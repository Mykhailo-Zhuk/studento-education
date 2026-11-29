#!/usr/bin/env python3
"""
Generate idempotent Supabase SQL rows (supabase/seed_post_may_2026.sql)
for lessons and homework conducted after 2026-05-10, reconstructed from
Mykhailo-Zhuk/my-obsidian-vaults:
  - studento/react/homeworks
  - studento/front-end-course-content/homeworks
  - studento/web-workshop-html-css/homeworks

Verifies every generated title against the exact folder-matching logic
used by src/app/api/homework/github-content/route.ts.
"""

from __future__ import annotations

import argparse
import re
import uuid
from pathlib import Path

NAMESPACE = uuid.UUID("9a2c4e18-6b11-4f52-8d93-1c4f7a2b5678")

# Reconstructed from vault youtube-description.md dates, course-structure.md,
# and git commit history after the 2026-05-11 HTML backup cutoff.
POST_MAY_2026_RECORDS = [
    # ── Group 15 (React, Sunday 15-17) — backup ended at L07 on 2026-05-10 ──
    ("Group 15", "React", "2026-05-17", "Lesson 8: React (useRef, useCallback, useMemo, memo)", "l08-useref-usecallback-usememo-memo", True),
    ("Group 15", "React", "2026-05-24", "Lesson 9: React (useContext, useReducer, Custom hooks)", "l09-usecontext-usereducer-custom-hooks", True),
    ("Group 15", "React", "2026-05-31", "Lesson 10: React (Project Tik-Tak-Toe)", "l10-project-tik-tak-toe", True),
    ("Group 15", "React", "2026-06-07", "Lesson 11: React (Form, react-hook-form)", "l11-form-react-hook-form", True),
    ("Group 15", "React", "2026-06-14", "Lesson 12: React Router Part 1", "l12-react-router-part-1", True),
    ("Group 15", "React", "2026-06-21", "Lesson 13: React Router Part 2", "l13-router-part-2", True),
    ("Group 15", "React", "2026-06-28", "Lesson 14: React Router Part 3, Zustand", "l14-react-router-part-3-zustand", True),
    ("Group 15", "React", "2026-07-05", "Lesson 15: React (Zustand)", "l15-zustand", True),
    ("Group 15", "React", "2026-07-12", "Lesson 16: RTK (Redux Toolkit)", "l16-rtk", True),
    ("Group 15", "React", "2026-07-25", "Lesson 17: Redux Toolkit, RTK Query", "l17-1-rtk-query", True),
    ("Group 15", "React", "2026-07-26", "Lesson 18: TanStack Query", "l18-tanstack-query", True),
    ("Group 15", "React", "2026-08-02", "Lesson 19: Vitest", "l19-vitest", True),
    ("Group 15", "React", "2026-08-09", "Lesson 20: UI and Animation Libraries, Motion, Shadcn UI", "l20-ui-animation-libraries", True),
    ("Group 15", "React", "2026-08-16", "Lesson 21: Recap (Type of React Styling, Conditional rendering, JSX, Components, Props)", "l21-recap-styling-rendering-jsx-components", True),
    ("Group 15", "React", "2026-08-29", "Lesson 22: Recap (Lists, Events, Hooks)", "l22-recap-hooks-2", True),
    ("Group 15", "React", "2026-08-30", "Lesson 23: Recap (useRef, useMemo, useCallback, memo, Custom hooks)", "L23-useRef-useMemo-useCallback-memo-Custom-hooks", True),

    # ── Group 14 (Web Workshop, Saturday 15-17) — backup ended at L14 on 2026-05-09 ──
    ("Group 14", "Web Workshop", "2026-05-16", "Lesson 15: First project (Contact, Footer Section)", "l15-first-project-contact-footer-section", True),
    ("Group 14", "Web Workshop", "2026-05-23", "Lesson 16: Git, GitHub", "l16-git-github", True),
    ("Group 14", "Web Workshop", "2026-05-30", "Lesson 17: One Page Project", "l17-one-page-project", True),
    ("Group 14", "Web Workshop", "2026-06-06", "Lesson 18: One Page Project", "l18-one-page-project", True),
    ("Group 14", "Web Workshop", "2026-06-13", "Lesson 19: Git, GitHub Pages, Media queries", "l19-git-github-pages-media-queries", True),
    ("Group 14", "Web Workshop", "2026-06-20", "Lesson 20: Variables, Preparing to exam project", "L20-variables-preparing-to-exam-project", True),
    ("Group 14", "Web Workshop", "2026-06-27", "Lesson 21: Final", "l21-final", False),

    # ── Group 13 (Front-End, Saturday 10-12) — backup ended at L18 on 2026-05-09 ──
    ("Group 13", "Front-End", "2026-05-16", "Lesson 19: JS (Scope, Loops)", "l19-scope-loops", True),
    ("Group 13", "Front-End", "2026-05-23", "Lesson 20: JS (Classes, Prototype)", "l20-classes-prototype", True),
    ("Group 13", "Front-End", "2026-05-30", "Lesson 21: JS (Error, DOM, Events, Promises, Async/await, REST API, JSON)", "l21-js-error-dom-events-promises-async-await-rest-api-json", False),
]


def resolve_base_path(course_type: str) -> str:
    t = course_type.lower()
    if "react" in t:
        return "studento/react/homeworks"
    if "web" in t and "workshop" in t:
        return "studento/web-workshop-html-css/homeworks"
    return "studento/front-end-course-content/homeworks"


def derive_folder(title_slug: str, type_slug: str) -> str | None:
    m = re.search(r"lesson-(\d+)", title_slug, re.I)
    if not m:
        return None
    n = int(m.group(1))
    prefix = f"L{n:02d}"
    course_words = {w for w in type_slug.split("-") if len(w) > 1}
    excluded = {"lesson", str(n), *course_words}
    topic_words = [
        w for w in title_slug.lower().split("-")
        if w and w not in excluded and not w.isdigit()
    ]
    return f"{prefix}-{'-'.join(topic_words)}" if topic_words else prefix


def find_folder(derived: str, folder_names: list[str]) -> str | None:
    target = derived.lower()
    for f in folder_names:
        if f.lower() == target:
            return f
    lesson_num = int(re.sub(r"^L0*", "", derived, flags=re.I).split("-")[0])
    by_num = [f for f in folder_names if re.match(rf"^L0*{lesson_num}([^0-9]|$)", f, re.I)]
    if not by_num:
        return None
    if len(by_num) == 1:
        return by_num[0]
    topic_words = [w for w in re.sub(r"^l\d+-?", "", target).split("-") if len(w) > 1]
    if not topic_words:
        return by_num[0]
    best = None
    best_score = -1
    best_extra = 10**9
    for folder in by_num:
        fwords = {w for w in re.sub(r"^l\d+(-\d+)?-", "", folder.lower()).split("-") if len(w) > 1}
        score = sum(1 for w in topic_words if w in fwords)
        extra = len(fwords) - score
        if score > best_score or (score == best_score and extra < best_extra):
            best, best_score, best_extra = folder, score, extra
    return best or by_num[0]


def slugify(s: str) -> str:
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s.lower()))


def sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    return "'" + val.replace("'", "''") + "'"


def det_uuid(kind: str, *parts: object) -> str:
    return str(uuid.uuid5(NAMESPACE, "|".join([kind, *(str(p) for p in parts)])))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--vault",
        type=Path,
        default=Path("/home/mykhailo-zhuk/Documents/my-obsidian-vaults"),
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=Path("supabase/seed_post_may_2026.sql"),
    )
    args = parser.parse_args()

    # Verify every record resolves to its exact GitHub vault folder
    folder_cache: dict[str, list[str]] = {}
    for group_name, course_type, dt, title, expected_folder, _ in POST_MAY_2026_RECORDS:
        base = resolve_base_path(course_type)
        if base not in folder_cache:
            folder_cache[base] = sorted(p.name for p in (args.vault / base).iterdir() if p.is_dir())
        derived = derive_folder(slugify(title), slugify(course_type))
        matched = find_folder(derived or "", folder_cache[base])
        if matched != expected_folder:
            raise AssertionError(
                f"Folder mismatch for {title!r}: derived={derived!r}, matched={matched!r}, expected={expected_folder!r}"
            )

    lessons_rows = []
    homework_rows = []
    for group_name, course_type, dt, title, folder, has_hw in POST_MAY_2026_RECORDS:
        l_id = det_uuid("post-may-lesson", group_name, dt, title)
        lessons_rows.append(
            f"  ({sql_str(l_id)}, {sql_str(title)}, {sql_str(group_name)}, {sql_str(course_type)}, "
            f"{sql_str(dt)}, 'Completed', 2, NULL, {'true' if has_hw else 'false'}, false, "
            f"{sql_str(f'Reconstructed from vault: {resolve_base_path(course_type)}/{folder}')})"
        )
        if has_hw:
            h_id = det_uuid("post-may-homework", group_name, dt, title)
            homework_rows.append(
                f"  ({sql_str(h_id)}, {sql_str(dt)}, {sql_str(group_name)}, {sql_str(course_type)}, "
                f"'Completed', {sql_str(title)}, NULL)"
            )

    sql_lines = [
        "-- ============================================================================",
        "-- Studento Education — Post-May 2026 Lessons & Homework",
        "-- Reconstructed from GitHub: Mykhailo-Zhuk/my-obsidian-vaults",
        "--   - studento/react/homeworks (Group 15: L08..L23)",
        "--   - studento/web-workshop-html-css/homeworks (Group 14: L15..L21)",
        "--   - studento/front-end-course-content/homeworks (Group 13: L19..L21)",
        f"-- Counts: lessons={len(lessons_rows)}, homework={len(homework_rows)}",
        "-- Safe to re-run: deterministic UUIDv5 IDs + ON CONFLICT (id) DO NOTHING",
        "-- ============================================================================",
        "",
        "BEGIN;",
        "",
        "-- 1. New lessons after 2026-05-10",
        "INSERT INTO public.lessons "
        "(id, title, group_name, type, date, status, hours, youtube_url, has_homework, has_feedback, comment) VALUES",
        ",\n".join(lessons_rows),
        "ON CONFLICT (id) DO NOTHING;",
        "",
        "-- 2. New homework entries after 2026-05-10 (matching vault folders with what-to-write.md)",
        "INSERT INTO public.homework (id, date, group_name, type, status, title, notes) VALUES",
        ",\n".join(homework_rows),
        "ON CONFLICT (id) DO NOTHING;",
        "",
        "-- 3. Update group completion dates based on final lessons found in vault",
        "UPDATE public.groups SET status = 'Finished', finished = '2026-06-27' WHERE name = 'Group 14' AND finished IS NULL;",
        "UPDATE public.groups SET status = 'Finished', finished = '2026-05-30' WHERE name = 'Group 13' AND finished IS NULL;",
        "UPDATE public.groups SET status = 'Finished', finished = '2026-08-30' WHERE name = 'Group 15' AND finished IS NULL;",
        "",
        "COMMIT;",
        "",
    ]

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n".join(sql_lines), encoding="utf-8")
    print(f"Verified 100% vault folder resolution and generated {args.output}")
    print(f"  lessons:  {len(lessons_rows)}")
    print(f"  homework: {len(homework_rows)}")


if __name__ == "__main__":
    main()
