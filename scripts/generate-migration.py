#!/usr/bin/env python3
"""
Generate an idempotent Supabase SQL migration file (supabase/seed_from_backup.sql)
from the Google Sheets HTML backup zip archive.

Usage:
  python3 scripts/generate-migration.py "/path/to/STUDENTO Front-end Course- Lessons.zip"
"""

from __future__ import annotations

import argparse
import os
import sys
import uuid
import zipfile
from collections import defaultdict
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path

NAMESPACE = uuid.UUID("7f3b9a10-2e4d-4c88-9b71-5a6c8e0f1234")

# Map student/group names to their corresponding Homework.html / Lessons.html group_name
# when the original Google Sheet used inconsistent naming for individual courses.
GROUP_TO_HW_GROUP_ALIASES = {
    "Mariana": "Individual Mariana",
    "Arthor": "Individual Arthur",
}
GROUP_TO_LESSON_GROUP_ALIASES = {
    "Mariana": "Individual Mariana",
    "Arthor": "Individual Artur",
}


class GoogleSheetHTMLParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.in_table = False
        self.in_tr = False
        self.in_cell = False
        self.rows: list[list[tuple[str, str, list[str], list[str]]]] = []
        self.cur_row: list[tuple[str, str, list[str], list[str]]] = []
        self.cur_text: list[str] = []
        self.cur_hrefs: list[str] = []
        self.cur_svgs: list[str] = []
        self.cur_tag = ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs_d = dict(attrs)
        if tag == "table":
            self.in_table = True
        elif self.in_table and tag == "tr":
            self.in_tr = True
            self.cur_row = []
        elif self.in_tr and tag in ("td", "th"):
            self.in_cell = True
            self.cur_text = []
            self.cur_hrefs = []
            self.cur_svgs = []
            self.cur_tag = tag
        elif self.in_cell and tag == "a":
            href = attrs_d.get("href")
            if href:
                self.cur_hrefs.append(href)
        elif self.in_cell and tag == "use":
            href = attrs_d.get("href") or attrs_d.get("xlink:href")
            if href:
                self.cur_svgs.append(href)
        elif self.in_cell and tag == "br":
            self.cur_text.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag == "table":
            self.in_table = False
        elif tag == "tr" and self.in_tr:
            self.in_tr = False
            self.rows.append(self.cur_row)
        elif tag in ("td", "th") and self.in_cell:
            self.in_cell = False
            txt = "".join(self.cur_text).strip()
            self.cur_row.append((self.cur_tag, txt, list(self.cur_hrefs), list(self.cur_svgs)))

    def handle_data(self, data: str) -> None:
        if self.in_cell:
            self.cur_text.append(data)


def parse_html(html_text: str) -> list[list[tuple[str, str, list[str], list[str]]]]:
    parser = GoogleSheetHTMLParser()
    parser.feed(html_text)
    return parser.rows


def read_sheet_from_source(source: Path, filename: str) -> str:
    if source.is_file() and source.suffix.lower() == ".zip":
        with zipfile.ZipFile(source, "r") as zf:
            for name in zf.namelist():
                if name.endswith("/" + filename) or name == filename:
                    return zf.read(name).decode("utf-8")
        raise FileNotFoundError(f"{filename} not found inside {source}")
    for candidate in [source / filename, *source.rglob(filename)]:
        if candidate.is_file():
            return candidate.read_text(encoding="utf-8")
    raise FileNotFoundError(f"{filename} not found under {source}")


def parse_date(raw: str) -> str | None:
    s = raw.strip()
    if not s:
        return None
    for fmt in ("%d.%m.%Y", "%Y-%m-%d", "%d-%m-%Y"):
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    raise ValueError(f"Unsupported date format: {raw!r}")


def det_uuid(kind: str, *parts: object) -> str:
    key = "|".join([kind, *(str(p) for p in parts)])
    return str(uuid.uuid5(NAMESPACE, key))


def sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    escaped = val.replace("'", "''")
    return f"'{escaped}'"


def sql_bool(val: bool) -> str:
    return "true" if val else "false"


def sql_num(val: float | int) -> str:
    if float(val).is_integer():
        return str(int(val))
    return str(val)


def clean_opt(val: str) -> str | None:
    s = val.strip()
    return s if s else None


def clean_telegram(val: str) -> str | None:
    s = val.strip()
    if not s or s == "-":
        return None
    return s


def cell_val(row: list[tuple[str, str, list[str], list[str]]], idx: int) -> str:
    return row[idx][1].strip() if idx < len(row) else ""


def cell_href_or_val(row: list[tuple[str, str, list[str], list[str]]], idx: int) -> str | None:
    if idx >= len(row):
        return None
    _, txt, hrefs, _ = row[idx]
    if hrefs and hrefs[0].strip():
        return hrefs[0].strip()
    return clean_opt(txt)


def cell_checked(row: list[tuple[str, str, list[str], list[str]]], idx: int) -> bool:
    if idx >= len(row):
        return False
    _, txt, _, svgs = row[idx]
    if any("checked-checkbox" in s and "unchecked" not in s for s in svgs):
        return True
    return txt.strip().lower() in ("true", "yes", "1")


def extract_data(source: Path) -> dict[str, list[dict]]:
    # 1. Groups
    g_rows = parse_html(read_sheet_from_source(source, "Groups.html"))
    groups = []
    for row in g_rows[3:]:
        cells = row[1:]
        if not any(c[1] for c in cells):
            continue
        name = cell_val(cells, 0)
        groups.append(
            {
                "id": det_uuid("group", name),
                "name": name,
                "type": cell_val(cells, 1),
                "status": cell_val(cells, 2) or "Not started",
                "members": clean_opt(cell_val(cells, 3)),
                "started": parse_date(cell_val(cells, 5)),
                "finished": parse_date(cell_val(cells, 6)),
                "schedule_time": clean_opt(cell_val(cells, 7)),
                "journal_url": cell_href_or_val(cells, 8),
                "telegram_url": cell_href_or_val(cells, 9),
                "notes": clean_opt(cell_val(cells, 10)),
            }
        )

    # 2. Lessons
    l_rows = parse_html(read_sheet_from_source(source, "Lessons.html"))
    lessons = []
    for row_idx, row in enumerate(l_rows[5:], start=5):
        cells = row[1:]
        if not any(c[1] or c[3] for c in cells):
            continue
        title = cell_val(cells, 0)
        group_name = cell_val(cells, 1)
        course_type = cell_val(cells, 2)
        date_iso = parse_date(cell_val(cells, 3))
        status = cell_val(cells, 4) or "Completed"
        raw_hours = cell_val(cells, 5)
        hours = float(raw_hours.replace(",", ".")) if raw_hours else 0.0
        lessons.append(
            {
                "id": det_uuid("lesson", row_idx, group_name, date_iso, title),
                "title": title,
                "group_name": group_name,
                "type": course_type,
                "date": date_iso,
                "status": status,
                "hours": hours,
                "youtube_url": cell_href_or_val(cells, 6),
                "has_homework": cell_checked(cells, 7),
                "has_feedback": cell_checked(cells, 8),
                "comment": clean_opt(cell_val(cells, 9)),
            }
        )

    # 3. Homework
    h_rows = parse_html(read_sheet_from_source(source, "Homework.html"))
    homeworks = []
    for row_idx, row in enumerate(h_rows[3:], start=3):
        cells = row[1:]
        if not any(c[1] for c in cells):
            continue
        date_iso = parse_date(cell_val(cells, 0))
        group_name = cell_val(cells, 3)
        course_type = cell_val(cells, 4)
        status = cell_val(cells, 5) or "Completed"
        title = cell_val(cells, 6)
        notes = clean_opt(cell_val(cells, 8))
        homeworks.append(
            {
                "id": det_uuid("homework", row_idx, group_name, date_iso, title),
                "date": date_iso,
                "group_name": group_name,
                "type": course_type,
                "status": status,
                "title": title,
                "notes": notes,
            }
        )

    # Build chronological homework & lesson lookup per group for student_homework_records
    hw_by_group: dict[str, list[dict]] = defaultdict(list)
    for hw in homeworks:
        hw_by_group[hw["group_name"]].append(hw)
    for g in hw_by_group:
        # Sheet is newest-first; reverse first to preserve same-day order, then sort by date ASC
        hw_by_group[g] = sorted(reversed(hw_by_group[g]), key=lambda x: x["date"])

    lessons_by_group: dict[str, list[dict]] = defaultdict(list)
    for ls in lessons:
        lessons_by_group[ls["group_name"]].append(ls)
    for g in lessons_by_group:
        lessons_by_group[g] = sorted(reversed(lessons_by_group[g]), key=lambda x: x["date"])

    # 4. Students & 5. Student Homework Records
    s_rows = parse_html(read_sheet_from_source(source, "Students.html"))
    students = []
    hw_records = []
    for row_idx, row in enumerate(s_rows[5:], start=5):
        cells = row[1:]
        if not any(c[1] for c in cells):
            continue
        name = cell_val(cells, 0)
        course_type = cell_val(cells, 1)
        status = cell_val(cells, 2) or "In progress"
        telegram = clean_telegram(cell_val(cells, 3))
        group_name = cell_val(cells, 4)
        started = parse_date(cell_val(cells, 5))
        finished = parse_date(cell_val(cells, 6))
        github_username = clean_opt(cell_val(cells, 7))
        score_str = cell_val(cells, 9)
        notes = clean_opt(cell_val(cells, 11))

        student_id = det_uuid("student", row_idx, group_name, name, started)
        students.append(
            {
                "id": student_id,
                "name": name,
                "type": course_type,
                "status": status,
                "telegram": telegram,
                "group_name": group_name,
                "started": started,
                "finished": finished,
                "github_username": github_username,
                "exam_project_url": None,
                "notes": notes,
            }
        )

        if score_str:
            scores = [p.strip() for p in score_str.split(",") if p.strip() != ""]
            hw_group_key = GROUP_TO_HW_GROUP_ALIASES.get(group_name, group_name)
            lesson_group_key = GROUP_TO_LESSON_GROUP_ALIASES.get(group_name, group_name)
            group_hws = hw_by_group.get(hw_group_key, [])
            group_lessons = lessons_by_group.get(lesson_group_key, [])

            for i, score_tok in enumerate(scores):
                completed = score_tok == "1"
                if i < len(group_hws):
                    hw_id = group_hws[i]["id"]
                    rec_date = group_hws[i]["date"]
                elif i < len(group_lessons):
                    hw_id = None
                    rec_date = group_lessons[i]["date"]
                else:
                    hw_id = None
                    rec_date = finished or started

                hw_records.append(
                    {
                        "id": det_uuid("shr", student_id, i),
                        "student_id": student_id,
                        "homework_id": hw_id,
                        "date": rec_date,
                        "completed": completed,
                    }
                )

    return {
        "groups": groups,
        "students": students,
        "lessons": lessons,
        "homework": homeworks,
        "student_homework_records": hw_records,
    }


def generate_sql(data: dict[str, list[dict]], out_path: Path) -> None:
    lines: list[str] = [
        "-- ============================================================================",
        "-- Studento Education — Data Migration from Google Sheets HTML Backup",
        "-- Source backup date: 2026-05-11",
        f"-- Counts: groups={len(data['groups'])}, students={len(data['students'])}, "
        f"lessons={len(data['lessons'])}, homework={len(data['homework'])}, "
        f"student_homework_records={len(data['student_homework_records'])}",
        "-- Safe to re-run: deterministic UUIDv5 IDs + ON CONFLICT (id) DO NOTHING",
        "-- Prerequisite: run supabase/schema.sql first",
        "-- ============================================================================",
        "",
        "BEGIN;",
        "",
    ]

    # Groups
    lines.append("-- 1. groups")
    if data["groups"]:
        lines.append(
            "INSERT INTO public.groups "
            "(id, name, type, status, members, started, finished, schedule_time, journal_url, telegram_url, notes) VALUES"
        )
        vals = []
        for g in data["groups"]:
            vals.append(
                f"  ({sql_str(g['id'])}, {sql_str(g['name'])}, {sql_str(g['type'])}, {sql_str(g['status'])}, "
                f"{sql_str(g['members'])}, {sql_str(g['started'])}, {sql_str(g['finished'])}, "
                f"{sql_str(g['schedule_time'])}, {sql_str(g['journal_url'])}, {sql_str(g['telegram_url'])}, "
                f"{sql_str(g['notes'])})"
            )
        lines.append(",\n".join(vals))
        lines.append("ON CONFLICT (id) DO NOTHING;\n")

    # Students
    lines.append("-- 2. students")
    if data["students"]:
        lines.append(
            "INSERT INTO public.students "
            "(id, name, type, status, telegram, group_name, started, finished, github_username, exam_project_url, notes) VALUES"
        )
        vals = []
        for s in data["students"]:
            vals.append(
                f"  ({sql_str(s['id'])}, {sql_str(s['name'])}, {sql_str(s['type'])}, {sql_str(s['status'])}, "
                f"{sql_str(s['telegram'])}, {sql_str(s['group_name'])}, {sql_str(s['started'])}, "
                f"{sql_str(s['finished'])}, {sql_str(s['github_username'])}, {sql_str(s['exam_project_url'])}, "
                f"{sql_str(s['notes'])})"
            )
        lines.append(",\n".join(vals))
        lines.append("ON CONFLICT (id) DO NOTHING;\n")

    # Lessons
    lines.append("-- 3. lessons")
    if data["lessons"]:
        lines.append(
            "INSERT INTO public.lessons "
            "(id, title, group_name, type, date, status, hours, youtube_url, has_homework, has_feedback, comment) VALUES"
        )
        vals = []
        for l in data["lessons"]:
            vals.append(
                f"  ({sql_str(l['id'])}, {sql_str(l['title'])}, {sql_str(l['group_name'])}, {sql_str(l['type'])}, "
                f"{sql_str(l['date'])}, {sql_str(l['status'])}, {sql_num(l['hours'])}, {sql_str(l['youtube_url'])}, "
                f"{sql_bool(l['has_homework'])}, {sql_bool(l['has_feedback'])}, {sql_str(l['comment'])})"
            )
        lines.append(",\n".join(vals))
        lines.append("ON CONFLICT (id) DO NOTHING;\n")

    # Homework
    lines.append("-- 4. homework")
    if data["homework"]:
        lines.append(
            "INSERT INTO public.homework "
            "(id, date, group_name, type, status, title, notes) VALUES"
        )
        vals = []
        for h in data["homework"]:
            vals.append(
                f"  ({sql_str(h['id'])}, {sql_str(h['date'])}, {sql_str(h['group_name'])}, {sql_str(h['type'])}, "
                f"{sql_str(h['status'])}, {sql_str(h['title'])}, {sql_str(h['notes'])})"
            )
        lines.append(",\n".join(vals))
        lines.append("ON CONFLICT (id) DO NOTHING;\n")

    # Student homework records (chunked in batches of 500 for readability & SQL Editor comfort)
    lines.append("-- 5. student_homework_records")
    recs = data["student_homework_records"]
    batch_size = 500
    for start in range(0, len(recs), batch_size):
        chunk = recs[start : start + batch_size]
        lines.append(
            "INSERT INTO public.student_homework_records "
            "(id, student_id, homework_id, date, completed) VALUES"
        )
        vals = [
            f"  ({sql_str(r['id'])}, {sql_str(r['student_id'])}, {sql_str(r['homework_id'])}, "
            f"{sql_str(r['date'])}, {sql_bool(r['completed'])})"
            for r in chunk
        ]
        lines.append(",\n".join(vals))
        lines.append("ON CONFLICT (id) DO NOTHING;\n")

    lines.append("COMMIT;\n")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Supabase SQL seed from HTML backup zip.")
    parser.add_argument("source", type=Path, help="Path to backup .zip file or extracted folder")
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=Path("supabase/seed_from_backup.sql"),
        help="Output SQL path (default: supabase/seed_from_backup.sql)",
    )
    args = parser.parse_args()

    data = extract_data(args.source)
    generate_sql(data, args.output)

    linked = sum(1 for r in data["student_homework_records"] if r["homework_id"] is not None)
    unlinked = len(data["student_homework_records"]) - linked
    size_kb = args.output.stat().st_size / 1024
    print(f"Generated {args.output} ({size_kb:.1f} KB)")
    print(f"  groups:                   {len(data['groups'])}")
    print(f"  students:                 {len(data['students'])}")
    print(f"  lessons:                  {len(data['lessons'])}")
    print(f"  homework:                 {len(data['homework'])}")
    print(f"  student_homework_records: {len(data['student_homework_records'])} (linked to homework: {linked}, unlinked/extra: {unlinked})")


if __name__ == "__main__":
    main()
