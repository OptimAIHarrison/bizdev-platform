/* Playbook additions: daily blocks, Today's 15 and weekly Batches, LinkedIn Challenge. Loaded after guide.js. */
(function () {
  const C = window.CONTENT, G = window.GUIDE; if (!C || !G) return;
  const p = x => ({ t: 'p', x }), h = x => ({ t: 'h', x });
  const blocksDay = [
    h('The five blocks'),
    p('Your day is five blocks in a fixed order. A standard day is 135 minutes. On a 120-minute day add the Stretch block for up to 195.'),
    p('Two streams run side by side. Stream 1 works people already in your Sheet (Today’s 15, in Load & Qualify). Stream 2 is prospecting: finding new people outside your list, which is the first item in Stretch.'),
    p('1. Load & Qualify, 30 minutes. Load today’s 15 contacts from your Sheet (15 minutes), then research and qualify them (15 minutes).'),
    p('2. Core Outreach, 60 minutes. Outreach, replies and follow-ups, conversations, stakeholders and the Prospect CRM. The research task now lives in block 1.'),
    p('3. Stretch, up to 60 minutes. Only on a 120-minute day. Prospecting first, then content, deeper stakeholder work and sales work.'),
    p('4. LinkedIn Challenge, 30 minutes. One 20-minute challenge task plus a 10-minute booster. Optional extras sit beside it and do not count towards the 30.'),
    p('5. Wrap-up, 15 minutes. Update prospects and stages, close the loop in your Sheet, tick the day and set tomorrow’s three actions.'),
    h('Why this order'),
    p('Loading and qualifying first means every later block works from real, checked names. The Wrap-up last means the Sheet, the Pipeline and your counters are right before you stop. Your streak still depends on Core Outreach, so a short day never breaks it.'),
    h('Rewards'),
    p('Each block pays XP as you tick it. Load & Qualify and Wrap-up pay a little, the LinkedIn Challenge pays the most, and ticking every block in a day earns a 25 XP Full House bonus and the Full House badge.')
  ];
  const blocksBatch = [
    h('The weekly Batch'),
    p('A Batch is one week of contacts from your master Sheet. You name it (Batch 1, Batch 2), choose the playbook and persona, and it runs Monday to Sunday. A new name every week keeps the same group from sitting in front of you for three weeks.'),
    h('Today’s 15 as a task'),
    p('Load today’s 15 is the first task of the day. In your Sheet, filter to this Batch with Added = No. Copy the header row plus the next 15 contacts, paste them into the box on the Batch page and press Import. Then set Added = Yes in the Sheet. The task ticks itself when the import reaches 15.'),
    p('Research and qualify the 15 is the second task. Open each profile or site, confirm the person and business are real, record one real signal each, and mark dead or do-not-contact rows.'),
    h('Email and LinkedIn'),
    p('Email only people whose Email type is “published” for their role. Everyone else is LinkedIn only. The app tracks and prompts. It never sends a message.'),
    h('Keeping the Sheet safe'),
    p('Your 40,000-contact list stays in your private Sheet. The app only holds the rows you paste, and it is not connected to the Sheet. Turn on minimal data on the Batch page if you want names and LinkedIn links only.')
  ];
  const blocksLi = [
    h('What it is'),
    p('The LinkedIn Challenge is a 90-day plan built from your LinkedIn for Consultants material. It sits in its own block every day: one challenge task (20 minutes) and a booster (10 minutes).'),
    h('How it runs'),
    p('Monday, Tuesday, Thursday and Friday show the next challenge day. Wednesday is a wildcard: first your profile checklist, one section at a time, then rotating wildcards such as repurposing an article or scheduling the week’s posts. Weekends have no block.'),
    p('Progress follows a pointer, not the calendar. Miss a day and you pick up with the next one, so nothing piles up. You can skip a day, mark it done from the Challenge page, or undo it.'),
    h('Boosters and extras'),
    p('Every weekday adds a 10-minute booster, picked by day of the week and rotating weekly, such as reposting your morning posts or turning an article into a post. Two optional extras appear each day for more time. They earn XP but do not count towards the 30 minutes.'),
    h('Where it links'),
    p('Each task has a More detail dropdown with the goals, why it works, steps, a quick tip, a go-further idea and a copyable AI prompt. Quick links jump to Ready-to-post content, AI prompts, scripts, Find prospects, Pipeline or Progress depending on the task.'),
    h('Rewards'),
    p('The challenge pays 12 XP, the booster 5 and each extra 3. Badges mark Day 1 and then 10, 30, 60 and 90 days done.'),
    p('Note: the prompts and examples come from a recruiter-focused course. Adapt the wording to OptimAI or Nudge Digital before you post.')
  ];
  ['optimai', 'nudge'].forEach(pb => {
    const a = C.lib[pb] || (C.lib[pb] = []), n0 = a.reduce((m, s) => Math.max(m, +s.n || 0), 0);
    [['Your daily blocks and timings', blocksDay], ['Today’s 15 and weekly Batches', blocksBatch], ['LinkedIn Challenge (90 days)', blocksLi]].forEach(([title, blocks], i) => {
      const n = n0 + 1 + i;
      a.push({ id: String(n), n, title, blocks, text: title + ' ' + blocks.map(b => b.x).join(' ') });
    });
  });
  G.detail['optimai:pros'] = { what: 'Stream 2. Find new people who are not in your Sheet. This is separate from Today’s 15, which works the people you already have.', steps: ['Run today’s source from the focus line at the top of Today: LinkedIn saved search, Seek job ads, Google Maps for trades.', 'Shortlist 5 people who fit: right size of business, right role, something recent you can see.', 'Write down one real signal for each: something you actually saw, not a guess.', 'Add them in Pipeline. They count towards Researched automatically.'], done: '5 new people are in Pipeline with a source and a signal.', tips: ['Keep your Sheet and this stream apart. New people you find yourself go straight to Pipeline, not the Sheet.'] };
  /* the research task now sits in Load & Qualify and covers the 15 */
  const fix = {
    'optimai:disc': 'Qualify today’s 15. Confirm each person, role and business is real and current, and write down one real signal for each. A signal is something you actually saw, not a guess about their problems.',
    'nudge:res': 'Qualify today’s 15. For each, log a source link, the trigger and one observable gap, then score it out of 100. Stop researching any one prospect after 5 minutes.'
  };
  Object.keys(fix).forEach(k => { if (G.detail[k]) { G.detail[k].what = fix[k]; G.detail[k].done = 'All 15 are checked, each has a signal, and dead or do-not-contact rows are marked in your Sheet.'; } });
  [['batch', 'Batch', 'One week of contacts from your master Sheet, named Batch 1, Batch 2 and so on. You paste today’s 15 from the Batch into the Batch page each day.'],
   ['today15', 'Today’s 15', 'The daily slice of your Batch: 15 contacts you load, qualify and work. Loading them is the first task in Load & Qualify.'],
   ['booster', 'Booster', 'A 10-minute add-on to the LinkedIn Challenge task, such as reposting your morning posts or turning an article into a post. It rotates weekly.'],
   ['wrapup', 'Wrap-up', 'The last 15 minutes of the day: update prospects and stages, close the loop in your Sheet, tick the boxes and set tomorrow’s three actions.'],
   ['lichallenge', 'LinkedIn Challenge', 'A 90-day LinkedIn plan with one task a day, a Wednesday wildcard and a daily booster. Progress follows the next unfinished day, not the calendar.']
  ].forEach(([k, term, def]) => { if (!G.gloss.some(g => g.k === k)) G.gloss.push({ k, term, def }); });
})();
