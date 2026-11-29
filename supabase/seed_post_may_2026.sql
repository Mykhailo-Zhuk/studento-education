-- ============================================================================
-- Studento Education — Post-May 2026 Lessons & Homework
-- Reconstructed from GitHub: Mykhailo-Zhuk/my-obsidian-vaults
--   - studento/react/homeworks (Group 15: L08..L23)
--   - studento/web-workshop-html-css/homeworks (Group 14: L15..L21)
--   - studento/front-end-course-content/homeworks (Group 13: L19..L21)
-- Counts: lessons=26, homework=24
-- Safe to re-run: deterministic UUIDv5 IDs + ON CONFLICT (id) DO NOTHING
-- ============================================================================

BEGIN;

-- 1. New lessons after 2026-05-10
INSERT INTO public.lessons (id, title, group_name, type, date, status, hours, youtube_url, has_homework, has_feedback, comment) VALUES
  ('6712da8f-1b3e-5138-9565-3ca4bef93da3', 'Lesson 8: React (useRef, useCallback, useMemo, memo)', 'Group 15', 'React', '2026-05-17', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l08-useref-usecallback-usememo-memo'),
  ('78e17757-4d10-5e7a-93dc-a431edd3b037', 'Lesson 9: React (useContext, useReducer, Custom hooks)', 'Group 15', 'React', '2026-05-24', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l09-usecontext-usereducer-custom-hooks'),
  ('dd52db5a-9e26-5ce1-8753-a09a333a39b1', 'Lesson 10: React (Project Tik-Tak-Toe)', 'Group 15', 'React', '2026-05-31', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l10-project-tik-tak-toe'),
  ('51d02f58-2de2-5c48-90aa-a93f4a7415aa', 'Lesson 11: React (Form, react-hook-form)', 'Group 15', 'React', '2026-06-07', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l11-form-react-hook-form'),
  ('ece02a4c-3abe-5951-afa8-c9fa9cea799f', 'Lesson 12: React Router Part 1', 'Group 15', 'React', '2026-06-14', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l12-react-router-part-1'),
  ('d1906f09-3006-5064-b78b-5420eb2de08a', 'Lesson 13: React Router Part 2', 'Group 15', 'React', '2026-06-21', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l13-router-part-2'),
  ('0eee2cd6-66f3-5fee-a2d5-09ec88dd59cc', 'Lesson 14: React Router Part 3, Zustand', 'Group 15', 'React', '2026-06-28', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l14-react-router-part-3-zustand'),
  ('921b82bf-1c32-5f76-8cfd-c4176ca6dfec', 'Lesson 15: React (Zustand)', 'Group 15', 'React', '2026-07-05', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l15-zustand'),
  ('7f30a0c2-2d39-56d3-a582-66c05113198c', 'Lesson 16: RTK (Redux Toolkit)', 'Group 15', 'React', '2026-07-12', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l16-rtk'),
  ('c2c07fe2-1c90-5603-9f10-8e15efaef32d', 'Lesson 17: Redux Toolkit, RTK Query', 'Group 15', 'React', '2026-07-25', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l17-1-rtk-query'),
  ('92227842-56c9-5ebf-ab51-c85f42398bfc', 'Lesson 18: TanStack Query', 'Group 15', 'React', '2026-07-26', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l18-tanstack-query'),
  ('fccf461e-d0a9-546e-9ae9-ee79c39090d9', 'Lesson 19: Vitest', 'Group 15', 'React', '2026-08-02', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l19-vitest'),
  ('a8050452-a069-53eb-9e74-582ec3591a90', 'Lesson 20: UI and Animation Libraries, Motion, Shadcn UI', 'Group 15', 'React', '2026-08-09', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l20-ui-animation-libraries'),
  ('4f089ba0-e672-5481-bb30-7621c4bbdb2e', 'Lesson 21: Recap (Type of React Styling, Conditional rendering, JSX, Components, Props)', 'Group 15', 'React', '2026-08-16', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l21-recap-styling-rendering-jsx-components'),
  ('ec6d276f-c0c7-5020-ab12-3c5dca7c96fb', 'Lesson 22: Recap (Lists, Events, Hooks)', 'Group 15', 'React', '2026-08-29', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/l22-recap-hooks-2'),
  ('510bc941-c0c4-5c47-871e-0155561ace3d', 'Lesson 23: Recap (useRef, useMemo, useCallback, memo, Custom hooks)', 'Group 15', 'React', '2026-08-30', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/react/homeworks/L23-useRef-useMemo-useCallback-memo-Custom-hooks'),
  ('77fcf56d-d527-56b4-b20a-1d90296fe425', 'Lesson 15: First project (Contact, Footer Section)', 'Group 14', 'Web Workshop', '2026-05-16', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l15-first-project-contact-footer-section'),
  ('7f120d27-626e-53de-a1aa-b3b7be990ad7', 'Lesson 16: Git, GitHub', 'Group 14', 'Web Workshop', '2026-05-23', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l16-git-github'),
  ('41837492-d9a6-5d18-aad0-53829a40663e', 'Lesson 17: One Page Project', 'Group 14', 'Web Workshop', '2026-05-30', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l17-one-page-project'),
  ('3b34392f-09b5-5019-b41d-b19133af3a9a', 'Lesson 18: One Page Project', 'Group 14', 'Web Workshop', '2026-06-06', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l18-one-page-project'),
  ('452845bd-2f45-5ba6-a109-77342d4cdc5f', 'Lesson 19: Git, GitHub Pages, Media queries', 'Group 14', 'Web Workshop', '2026-06-13', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l19-git-github-pages-media-queries'),
  ('87ec0499-2860-5623-bcaf-45d557c1b57d', 'Lesson 20: Variables, Preparing to exam project', 'Group 14', 'Web Workshop', '2026-06-20', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/L20-variables-preparing-to-exam-project'),
  ('253537db-42b7-5ba5-b218-69d8b9c06a25', 'Lesson 21: Final', 'Group 14', 'Web Workshop', '2026-06-27', 'Completed', 2, NULL, false, false, 'Reconstructed from vault: studento/web-workshop-html-css/homeworks/l21-final'),
  ('60f25695-e9e1-5dfd-90ea-b390de9aa0d0', 'Lesson 19: JS (Scope, Loops)', 'Group 13', 'Front-End', '2026-05-16', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/front-end-course-content/homeworks/l19-scope-loops'),
  ('b5f182ff-0ed0-5368-9687-a65e94f27658', 'Lesson 20: JS (Classes, Prototype)', 'Group 13', 'Front-End', '2026-05-23', 'Completed', 2, NULL, true, false, 'Reconstructed from vault: studento/front-end-course-content/homeworks/l20-classes-prototype'),
  ('143653c4-61c0-5082-880d-b19055715b66', 'Lesson 21: JS (Error, DOM, Events, Promises, Async/await, REST API, JSON)', 'Group 13', 'Front-End', '2026-05-30', 'Completed', 2, NULL, false, false, 'Reconstructed from vault: studento/front-end-course-content/homeworks/l21-js-error-dom-events-promises-async-await-rest-api-json')
ON CONFLICT (id) DO NOTHING;

-- 2. New homework entries after 2026-05-10 (matching vault folders with what-to-write.md)
INSERT INTO public.homework (id, date, group_name, type, status, title, notes) VALUES
  ('8ee1172d-ba4b-58b5-b3f3-4754b3b20770', '2026-05-17', 'Group 15', 'React', 'Completed', 'Lesson 8: React (useRef, useCallback, useMemo, memo)', NULL),
  ('c7df7272-c54b-5ea6-a32b-fa9752f55ba8', '2026-05-24', 'Group 15', 'React', 'Completed', 'Lesson 9: React (useContext, useReducer, Custom hooks)', NULL),
  ('86c429fe-c5e5-54f4-b372-099b08e6b2e2', '2026-05-31', 'Group 15', 'React', 'Completed', 'Lesson 10: React (Project Tik-Tak-Toe)', NULL),
  ('1df21520-219c-5445-a388-5fa68c805d82', '2026-06-07', 'Group 15', 'React', 'Completed', 'Lesson 11: React (Form, react-hook-form)', NULL),
  ('05165946-c5ba-53b2-87ea-8e421004e299', '2026-06-14', 'Group 15', 'React', 'Completed', 'Lesson 12: React Router Part 1', NULL),
  ('9e62df1d-df64-53df-9017-26c74633792b', '2026-06-21', 'Group 15', 'React', 'Completed', 'Lesson 13: React Router Part 2', NULL),
  ('6322fc48-d4ba-52fa-ac92-f365a9e115ab', '2026-06-28', 'Group 15', 'React', 'Completed', 'Lesson 14: React Router Part 3, Zustand', NULL),
  ('f41585a8-4a20-5050-884f-da07d1a85d25', '2026-07-05', 'Group 15', 'React', 'Completed', 'Lesson 15: React (Zustand)', NULL),
  ('848806e9-a3a7-561c-8f53-397e4075d4e0', '2026-07-12', 'Group 15', 'React', 'Completed', 'Lesson 16: RTK (Redux Toolkit)', NULL),
  ('fef7766f-53a7-5de4-a302-1b703c2c079f', '2026-07-25', 'Group 15', 'React', 'Completed', 'Lesson 17: Redux Toolkit, RTK Query', NULL),
  ('fed0108a-91f7-51d9-9248-eb671f70e02a', '2026-07-26', 'Group 15', 'React', 'Completed', 'Lesson 18: TanStack Query', NULL),
  ('5244d6d6-c78c-5de5-8e5a-aabf3cee752f', '2026-08-02', 'Group 15', 'React', 'Completed', 'Lesson 19: Vitest', NULL),
  ('4399aa24-4f6c-59f5-a60f-0145a1d3de07', '2026-08-09', 'Group 15', 'React', 'Completed', 'Lesson 20: UI and Animation Libraries, Motion, Shadcn UI', NULL),
  ('b87e0e2b-6c06-51ae-859f-f5390a34c0f1', '2026-08-16', 'Group 15', 'React', 'Completed', 'Lesson 21: Recap (Type of React Styling, Conditional rendering, JSX, Components, Props)', NULL),
  ('b81d777f-a672-510f-aa72-36ba7b365362', '2026-08-29', 'Group 15', 'React', 'Completed', 'Lesson 22: Recap (Lists, Events, Hooks)', NULL),
  ('fb134ed9-93be-56f5-a6cc-c681e1e68a62', '2026-08-30', 'Group 15', 'React', 'Completed', 'Lesson 23: Recap (useRef, useMemo, useCallback, memo, Custom hooks)', NULL),
  ('d41aad73-a351-5ffb-81c2-f2d6659cd62c', '2026-05-16', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 15: First project (Contact, Footer Section)', NULL),
  ('2e33b016-1c6f-5796-b43a-8521d5e45e0b', '2026-05-23', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 16: Git, GitHub', NULL),
  ('6f0e324f-1f97-5f4c-a0ee-166895917913', '2026-05-30', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 17: One Page Project', NULL),
  ('4d137328-1082-5089-8de8-5c7326cad4e1', '2026-06-06', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 18: One Page Project', NULL),
  ('b5fbdaf0-a104-5731-b487-92ba9a5c5395', '2026-06-13', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 19: Git, GitHub Pages, Media queries', NULL),
  ('e1468fa5-5e19-5e68-8b1a-b1d84bc56ce4', '2026-06-20', 'Group 14', 'Web Workshop', 'Completed', 'Lesson 20: Variables, Preparing to exam project', NULL),
  ('02923cd6-379b-5fcb-8cec-17c73b6339b4', '2026-05-16', 'Group 13', 'Front-End', 'Completed', 'Lesson 19: JS (Scope, Loops)', NULL),
  ('cb83aa07-c0d8-5a3a-91a6-e0edae57801a', '2026-05-23', 'Group 13', 'Front-End', 'Completed', 'Lesson 20: JS (Classes, Prototype)', NULL)
ON CONFLICT (id) DO NOTHING;

-- 3. Update group completion dates based on final lessons found in vault
UPDATE public.groups SET status = 'Finished', finished = '2026-06-27' WHERE name = 'Group 14' AND finished IS NULL;
UPDATE public.groups SET status = 'Finished', finished = '2026-05-30' WHERE name = 'Group 13' AND finished IS NULL;
UPDATE public.groups SET status = 'Finished', finished = '2026-08-30' WHERE name = 'Group 15' AND finished IS NULL;

COMMIT;
