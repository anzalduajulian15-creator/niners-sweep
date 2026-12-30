# Running the online features

Leaderboards, Pick'em standings and progress sync use a free Supabase database (project **niners-sweep**, owned by the repository owner). `schema.sql` is the full setup.

Open the project at https://supabase.com/dashboard, then go to **SQL Editor** to run any of the commands below.

## Moderation

Hide a name from every leaderboard (their scores stay, but nobody sees them):

```sql
select ns.hide_name('Their Name');
```

Show it again:

```sql
select ns.unhide_name('Their Name');
```

Delete all of a player's scores (for example, obvious cheating):

```sql
select ns.remove_scores('Their Name');
```

Block another word in names (lowercase, letters only; it blocks any name containing it):

```sql
insert into ns.blocked_words values ('word');
```

## Handy checks

How many players and scores there are:

```sql
select (select count(*) from ns.profiles where name is not null) as named_players,
       (select count(*) from ns.devices) as devices,
       (select count(*) from ns.scores) as scores;
```

This week's top Blitz scores, including hidden players:

```sql
select p.name, p.hidden, s.score, s.created_at
from ns.scores s join ns.profiles p on p.id = s.profile_id
where s.game = 'blitz' and s.week = ns.week_of(now())
order by s.score desc limit 50;
```

## Good to know

- The free plan pauses a project after about a week with no traffic. Opening the app counts as traffic. If it ever pauses, press **Restore** on the project page; nothing is lost.
- The key in `niners/js/online.js` is the project's *publishable* key. It's meant to be public; it can only call the checked functions in `schema.sql`. Never put the *secret* key (or service role key) in the app or the repository.
- Score limits: Trivia Blitz up to 3,000 points, Gauntlet up to 5 rounds, field goals up to 80 yards in steps of 5. If you change a game's scoring, update `ns_submit` to match.
