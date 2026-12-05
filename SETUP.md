# Planner setup

You only need one account: GitHub. GitHub hosts the app, and you sign in to Supabase, which stores your synced tasks, with your GitHub account.

## 1. GitHub

1. Create a free account at https://github.com if you don't have one.
2. Connect it to Claude at https://claude.ai/connect-github.

## 2. Supabase (stores your tasks)

1. Go to https://supabase.com, choose **Continue with GitHub**, and create a new project.
2. Open **SQL Editor**, paste this and click Run:

```sql
create table planner (
  user_id uuid primary key references auth.users default auth.uid(),
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table planner enable row level security;
create policy "own row" on planner for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.planner to authenticated;
```

3. Open **Project settings > API**, copy the **Project URL** and the **anon public** key, and send both to Claude.

The anon key is meant to be public. The security policy above means each login can only read and write its own tasks.

## 3. Publish the app (Claude does most of this)

1. Create the repo yourself at https://github.com/new: name it `planner`, choose **Public**, and leave everything else empty. GitHub Pages is free only for public repos, and your tasks are never in the repo.
2. Claude pushes the app to it.
3. Claude turns on GitHub Pages. Your address is `https://<your-github-name>.github.io/planner/`.
4. Open that address in Safari on your iPhone, tap Share, and choose **Add to Home Screen**. It opens like an app and works offline.

From now on, every change Claude pushes goes live within about a minute. The app shows the new version the second time you open it.

## 4. Sign in

First, in Supabase open **Authentication > URL Configuration**. Set **Site URL** to `https://nate-vd.github.io/planner/` and add the same address under **Redirect URLs**. Otherwise the confirmation email links to localhost.


Tap **Sync** in the app's header. Create an account once, confirm it from the email, then sign in with it on each device.

## 5. Lock it to just you

Until you do this, anyone who finds the address could create their own account. They would never see your tasks, but they would be using your Supabase project. Once your own account works:

1. In Supabase, open **Authentication > Sign In / Providers**.
2. Turn off **Allow new users to sign up** and save.

Your account keeps working on all your devices.

## How sync works

Each device keeps its own copy, so the planner works offline. When you make a change it uploads the whole planner, and when you come back to the app it downloads any newer copy. If you edit on two devices while both are offline, the most recent change wins.
