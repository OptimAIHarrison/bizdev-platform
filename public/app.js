(function () {
'use strict';

/* ---------- helpers ---------- */
const C = window.CONTENT || { lib: { nudge: [], optimai: [] }, ideas: [], meta: {}, scripts: [] };
const G = window.GUIDE || { detail: {}, gloss: [], roadmap: {}, d90: [] };
const KEY = 'infinity_outreach_v2', OLDKEY = 'optimai_desk_v1';
const $ = s => document.querySelector(s);
const iso = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const parse = s => new Date(s + 'T12:00:00');
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso();
const dow = s => parse(s).getDay();
const mondayOf = s => addD(s, -((dow(s) + 6) % 7));
const dnum = s => Math.floor(parse(s).getTime() / 864e5);
const fmt = (s, o) => parse(s).toLocaleDateString('en-AU', o || { weekday: 'short', day: 'numeric', month: 'short' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const isWeekend = s => [0, 6].includes(dow(s));
const nextWorking = s => { let d = addD(s, 1); while (isWeekend(d)) d = addD(d, 1); return d; };
const prevWorking = s => { let d = addD(s, -1); while (isWeekend(d)) d = addD(d, -1); return d; };

/* ---------- reference data ---------- */
const CT = { res: 'Researched', req: 'LinkedIn requests', email: 'Emails', sent: 'Outreach sent', reply: 'Replies', call: 'Calls booked', fu: 'Follow-ups', partner: 'Stakeholder touches', post: 'Posts', hrs: 'Hours logged' };
const XPC = { res: 2, req: 2, email: 3, sent: 3, reply: 5, call: 20, fu: 3, partner: 5, post: 8, hrs: 1 };
const STAGES = ['Discovered', 'Contacted', 'Replied', 'Call booked', 'Call done', 'Audit delivered', 'Proposal sent', 'Won', 'Lost'];
const ORD = STAGES.slice(0, 8);
const SXP = { Discovered: 3, Contacted: 5, Replied: 10, 'Call booked': 30, 'Call done': 55, 'Audit delivered': 85, 'Proposal sent': 125, Won: 225, Lost: 8 };
const CHANNELS = ['LinkedIn', 'Email', 'Phone', 'Referral', 'Event'];
const BASIS = ['n/a (LinkedIn or phone)', 'Role address published', 'Existing relationship', 'Express consent'];
const RANKS = ['Rookie', 'Spark', 'Hustler', 'Closer', 'Rainmaker', 'Legend', 'Infinite'];
const EXTRA_XP = 15, CORE_XP = 10, COREBONUS = 25, FULLBONUS = 25;

const PB = {
  optimai: {
    name: 'OptimAI', tag: 'Workflow automation', max: 4, gaps: { 1: 4, 2: 6, 3: 11 },
    segs: ['Prof. services / agency', 'Trades', 'Other'],
    core: [
      ['out', 'Outreach', 20, 'Work the “Who to contact” list first: Today’s 15, then new prospects from Stream 2. Email only where the Email type is published, otherwise LinkedIn. 5 to 8 LinkedIn requests, no pitch. Up to 3 emails to role-published addresses with your name, business address and an unsubscribe line.'],
      ['fu', 'Replies and follow-ups', 15, 'Answer every new reply. Send follow-ups due today (day 4, 10, 21). Maximum 4 touches, then stop.'],
      ['conv', 'Conversations', 15, 'Prep or hold a discovery call, send a post-call summary, or chase an open proposal.'],
      ['part', 'Stakeholders and referrals', 5, 'One message, comment or reply to a stakeholder: a client, referral partner, introducer or partner prospect.'],
      ['trk', 'Prospect CRM', 5, 'Update every row touched (source, signal, channel, status, reply type, next action). Write tomorrow’s three actions.']],
    extra: [
      ['pros', 'Prospecting: find new people outside your list', 20, 'Stream 2. Run today’s source from the focus line (LinkedIn saved search, Seek job ads, Google Maps for trades). Find 5 new people who are not in your Sheet, record one real signal each and add them in Pipeline.'],
      ['cont', 'Content', 20, 'Draft or schedule the post, newsletter issue or article due this week. Label hypotheticals.'],
      ['part2', 'Stakeholders and referrals (deeper)', 10, 'Send a partnership message, book a coffee, thank someone who referred you, or check in with a client.'],
      ['sales', 'Sales work', 10, 'Deliver a Workflow Audit, write a proposal, or check feasibility. When calls appear, take time from content first.']],
    focus: {
      1: 'Source: LinkedIn saved search, shortlist 20 for the week. Plus: set the week’s targets, check Seek job-ad signals.',
      2: 'Source: Google Maps and phone for trades (from week 3). Plus: email batch, founder post.',
      3: 'Source: Seek job ads and growth announcements. Plus: 3 partner messages, page post.',
      4: 'Source: public requests for help (LinkedIn, communities). Plus: discovery calls, audits, proposals.',
      5: 'Light discovery only. Plus: newsletter or article work, KPI check, weekly review.',
      6: 'Weekend: optional Prospect CRM tidy only.', 0: 'Weekend: optional Prospect CRM tidy only.'},
    counters: ['res', 'req', 'email', 'reply', 'call', 'fu', 'partner', 'post'],
    targets: [['req', 30], ['email', 12], ['reply', 8], ['call', 2], ['partner', 3], ['post', 5], ['proposal', 1]],
    targetNote: 'Weekly targets are hypotheses from the playbook: 25 to 40 requests, 10 to 15 emails, 6 to 10 conversations, 1 to 3 calls, 3 partner messages, 3 founder + 2 page posts, 0 to 1 proposals. Replace with your own data after 4 weeks.',
    rules: [
      'Don’t pitch in a first message. Lead with one relevant question about a workflow.',
      'Never send the same message on LinkedIn and email within 5 days.',
      'No guessed, scraped or bought addresses. Honour opt-outs within 5 business days.',
      'Never claim a saving you haven’t validated with them. Say “on your figures, X to Y would be worth $Z a year”.',
      'No build proposal until you understand the process and know it’s feasible.'],
    decision: [],
    recurring: [
      ['w1', 'week', 'Founder posts (Mon, Wed, Fri)'], ['w2', 'week', 'Page posts (Tue, Thu)'], ['w3', 'week', 'Weekly review (Friday)'],
      ['f1', 'fortnight', 'One newsletter issue'], ['f2', 'fortnight', 'One website article'], ['f3', 'fortnight', 'Repurpose both into LinkedIn posts'],
      ['m1', 'month', 'Review pricing against real delivery hours'], ['m2', 'month', 'Retire the weakest channel'], ['m3', 'month', 'Update case studies and proof'], ['m4', 'month', 'Check Spam Act compliance and your consent records']],
    launch: [
      ['Week 1', [['a1', 'Competitor research (15 providers)'], ['a2', 'Prospect CRM set up'], ['a3', 'LinkedIn profile updated'], ['a4', 'Website fixes']]],
      ['Week 3', [['b1', 'Test trades with 20 contacts']]],
      ['Week 4', [['c1', 'Set days 31 to 60 goals']]]],
    review: ['What did I complete?', 'Which channel gave useful conversations?', 'Which problem got the most interest?', 'Which objection repeated?', 'What changes in the offer?', 'Stop, start, continue?', 'Next week’s three priorities?']

  },
  nudge: {
    name: 'Nudge Digital', tag: 'Founder and agency outreach', max: 3, gaps: { 1: 4, 2: 6 },
    segs: ['Founder (funding, launch, hiring)', 'Agency partner', 'Program manager', 'Other'],
    core: [
      ['out', 'Outreach', 20, 'Work the “Who to contact” list first: Today’s 15, then new prospects from Stream 2. Email only where the Email type is published, otherwise LinkedIn. Send up to 5 personalised messages to prospects scoring 75+, each citing one specific verified observation. Email only to addresses published for that role, with your name, business, ABN and an unsubscribe line.'],
      ['deals', 'Replies and follow-ups', 20, 'Replies, inbound enquiries and open opportunities first. Then follow-ups due today (day 4, day 10, then stop). Same-day recap after every call, quote within 2 working days. Reply to every message within 24 hours.'],
      ['rel', 'Stakeholders and referrals', 10, 'Comment on 3 posts from founders, agency owners or program managers on your list (a specific insight, not praise), or send one message to a stakeholder: a client, partner, referrer or introducer.'],
      ['crm', 'Prospect CRM', 10, 'Update every record touched (source link, score, consent basis, channel, status, next action and due date). Write tomorrow’s three priorities.']],
    extra: [
      ['xr', 'Prospecting: find new people outside your list (+15)', 15, 'Stream 2. Find new people who are not in your Sheet. Source from the funding scan, job posts, HubSpot directory or agency sites.'],
      ['xo', 'Outreach (+10)', 10, 'A fuller batch of personalised sends, still only to prospects that clear the score and consent checks.'],
      ['xf', 'Follow-ups and active deals (+5)', 5, 'Proposals due, quotes, call prep and discovery calls. When calls appear, take time from content first.'],
      ['xc', 'Content', 25, 'Draft or schedule the post, article or newsletter edition due this week. Label hypotheticals.'],
      ['xl', 'Stakeholders and referrals (deeper)', 15, 'Send a partner approach, book an intro call, send a pilot proposal, thank a referrer, or check in with a client. Content and relationships replace the 10-minute slot in the core.']],
    focus: {
      1: 'Pipeline review and research. Source: funding news (Startup Daily, SmartCompany, Capital Brief), job posts for first marketer hires. Review the pipeline, pick the 5 highest-scoring prospects for the week, 10-minute funding scan.',
      2: 'New outreach and sales conversations. Source: founder triggers (funding, launch, hiring). Founder outreach batch, discovery calls with same-day recaps, quotes due.',
      3: 'Agency partnerships, referrals, founder relationships. Source: HubSpot directory, agency sites (PR, creative, web, dev). Score agencies, 3 partner approaches, follow up partner conversations, check Innovation Victoria programs.',
      4: 'Content creation and distribution. Light research only. Write and schedule posts, article or newsletter edition, company page post reshared by you.',
      5: 'Follow-ups, CRM hygiene, scorecard, next-week plan. Light research only. Fill the scorecard, run the Friday review, set next week’s three priorities.',
      6: 'Weekend: optional Prospect CRM tidy only.', 0: 'Weekend: optional Prospect CRM tidy only.'},
    counters: ['res', 'sent', 'fu', 'reply', 'call', 'partner', 'post', 'hrs'],
    targets: [['res', 15], ['sent', 15], ['partner', 3], ['call', 1], ['post', 3], ['proposal', 1]],
    targetNote: 'Weekly targets are hypotheses from the playbook: about 15 researched and scored, about 15 qualified outreach, 3 partner conversations from week 2, about 1 discovery call, 2 to 3 founder posts plus 1 company page post. Replace with your own data at day 30 and 60.',
    rules: [
      'Score first. 75+ approach this week, 55 to 74 nurture, under 55 drop.',
      'No purchased, scraped or guessed addresses. No LinkedIn automation tools. Record the source link and consent basis for every contact.',
      'Every email carries your name, business, ABN and a working unsubscribe. Honour opt-outs within 5 working days.',
      'Standard sequence: first message, follow-up day 4, follow-up day 10, then stop. Check the Section 12 table for the exceptions (launch triggers, workshops, dormant leads).',
      'Only note what you can observe from outside. Never claim a prospect “needs” you unless a source supports it.',
      'Never name a client or quote a result without permission. Never promise rankings or AI search mentions.',
      'Three priorities a day, maximum. Don’t carry unfinished work forward unless it’s a follow-up. No new channel without dropping one.',
      'Priority order when time is short: 1 active deals and inbound, 2 due follow-ups, 3 new qualified outreach, 4 partner and referral work, 5 content, 6 systems and research.'],
    decision: [
      'A channel with 2 or more calls after 40 touches: double it.',
      'None after 40 well-targeted touches: change the message once, then stop.',
      'If calls aren’t happening by day 30, the message or segment is wrong, not the volume.',
      'No Substack, paid ads or events until two proposals a month are being won.'],
    recurring: [
      ['w1', 'week', '2 to 3 founder posts and 1 company page post'], ['w2', 'week', '10-minute funding scan'], ['w3', 'week', 'Friday scorecard and review'],
      ['f1', 'fortnight', 'One website article'], ['f2', 'fortnight', 'One newsletter edition (from week 4, opted-in subscribers only)'], ['f3', 'fortnight', 'Repurpose both into LinkedIn posts'],
      ['m1', 'month', 'Month review and ICP decision'], ['m2', 'month', 'Spam Act and consent-records check'], ['m3', 'month', 'Check offer prices against logged delivery hours'], ['m4', 'month', 'Rewrite any message with under 3% call rate'],
      ['q1', 'quarter', '60-minute competitor review: homepage, services, pricing, latest three posts. Update positioning and prices.']],
    launch: [
      ['Prep (Thu 29 and Fri 30 Oct)', [['p1', 'Screenshot LinkedIn company and founder pages'], ['p2', 'Pick two target segments and write each in one sentence'], ['p3', 'Set up the Prospect CRM'], ['p4', 'Subscribe to the Innovation Victoria newsletter']]],
      ['Week 1', [['a1', 'Prospect CRM live'], ['a2', '12 prospects verified and scored'], ['a3', 'Headline and About updated'], ['a4', 'Posts 1 and 2'], ['a5', 'First 5 messages sent'], ['a6', 'Ask two clients about a named case study']]],
      ['Week 2', [['b1', 'Follow-ups due'], ['b2', '3 partner approaches'], ['b3', 'Partner page drafted'], ['b4', 'Article 1 finalised']]],
      ['Week 3', [['c1', 'First discovery calls'], ['c2', 'Article 1 live'], ['c3', 'Newsletter signup form with consent wording']]],
      ['Week 4', [['d1', 'Month-1 review'], ['d2', 'About 3 calls held'], ['d3', '1 proposal sent'], ['d4', 'Newsletter Edition 1'], ['d5', 'Set days 31 to 60 priorities']]]],
    review: ['What did I finish?', 'What did I miss and why?', 'What produced replies or calls?', 'What didn’t work?', 'What do I continue, stop or change?', 'What are next week’s three priorities?']

  }
};
const PBS = Object.keys(PB);
/* ---------- LITE (travel) mode definitions ---------- */
// [id, title, minutes, description, counters to add, detail key from the full playbook]
const LITE = {
  optimai: {
    core: [
      ['conn', 'Connect with 5 people', 8, 'Send 5 LinkedIn connection requests to qualified owners or operations leads at 5 to 50 person businesses. No pitch, no link.', { req: 5 }, 'out'],
      ['msg', 'Message 5 people', 7, 'Send a short, specific message to 5 people: new accepts, warm leads or follow-ups that are due. Use a script and personalise one line.', { fu: 5 }, 'out'],
      ['after', 'After connection: follow up new accepts', 5, 'Anyone who accepted since yesterday gets a useful note that references their work. Ask one easy question.', {}, 'fu'],
      ['replies', 'Replies and follow-ups due', 5, 'Answer every reply today. Send the follow-ups that are due (day 4, 10 or 21). Maximum 4 touches.', {}, 'fu'],
      ['disc', 'Discovery: book or move one call forward', 5, 'Book, confirm or follow up one discovery call. Send your calendar link or a summary after a call.', {}, 'conv']
    ],
    extra: [
      ['res', 'Research and add 5 prospects', 10, 'Find 5 qualified prospects with a real signal, and add them in Pipeline (it counts automatically).', {}, 'disc'],
      ['content', 'Content out: publish or schedule one piece', 10, 'Post or schedule one LinkedIn post, founder post or article from the Content tab.', { post: 1 }, 'cont'],
      ['partner', 'Stakeholder or referral touch', 5, 'One message, comment or reply to a client, referral partner, introducer or partner prospect.', { partner: 1 }, 'part2'],
      ['trk', 'Update the Prospect CRM and set tomorrow', 5, 'Update stages, set next follow-up dates, and write tomorrow’s three actions.', {}, 'trk']
    ]
  },
  nudge: {
    core: [
      ['conn', 'Connect with 5 people', 8, 'Send 5 LinkedIn connection requests to founders and marketing leads who fit your list. No pitch.', { sent: 5 }, 'out'],
      ['msg', 'Message 5 people', 7, 'Send a short, specific message to 5 people: new accepts, warm leads or follow-ups that are due. Reference something real about their site or launch.', { fu: 5 }, 'out'],
      ['after', 'After connection: follow up new accepts', 5, 'Anyone who accepted since yesterday gets a useful note. Offer a quick tracking or marketing check, not a pitch.', {}, 'deals'],
      ['replies', 'Replies and follow-ups due', 5, 'Answer every reply. Move active deals forward with a next step and a date.', {}, 'deals'],
      ['disc', 'Discovery: book or move one call forward', 5, 'Book, confirm or follow up one free marketing and tracking review call.', {}, 'deals']
    ],
    extra: [
      ['res', 'Research and add 5 prospects', 10, 'Find 5 founders or startups with a real signal, score them, and add them in Pipeline (it counts automatically).', {}, 'res'],
      ['content', 'Content out: publish or schedule one piece', 10, 'Post or schedule one LinkedIn post, founder post, Substack piece or newsletter from the Content tab.', { post: 1 }, 'xc'],
      ['partner', 'Stakeholder or referral touch', 5, 'One message to a client, agency partner, referrer or introducer.', { partner: 1 }, 'rel'],
      ['trk', 'Update the Prospect CRM and set tomorrow', 5, 'Update stages, set next follow-up dates, and write tomorrow’s three actions.', {}, 'crm']
    ]
  }
};
const LITE_XP = 4, LITE_EXTRA_XP = 5, LITE_BONUS = 20, LITE_FULL = 15;

/* Quick links from each task to the right tool: [label, destination, group filter]. Lite and full mode use different task ids. */
const BT = ['Add today’s batch', 'batch', ''];
const LITE_LINKS = {
  optimai: {
    conn: [['Find people', 'find', 'LinkedIn people'], ['Connection notes', 'scripts', 'LinkedIn'], BT],
    msg: [['Message scripts', 'scripts', 'LinkedIn'], ['Who is due', 'pipe', '']],
    after: [['Accepted-note scripts', 'scripts', 'LinkedIn'], ['Pipeline', 'pipe', '']],
    replies: [['Reply scripts', 'scripts', 'Replies'], ['Who is due', 'pipe', '']],
    disc: [['Call scripts', 'scripts', 'Calls'], ['Pipeline', 'pipe', '']],
    res: [['Search prompts', 'find', ''], ['Add in Pipeline', 'pipe', '']],
    content: [['Ready-to-post', 'content', 'ready'], ['AI prompts', 'prompts', '']],
    partner: [['Network', 'partners', ''], ['Stakeholder scripts', 'scripts', 'Partners']],
    trk: [['Open Pipeline', 'pipe', '']]
  },
  nudge: {
    conn: [['Find people', 'find', 'LinkedIn people'], ['Connection notes', 'scripts', 'LinkedIn'], BT],
    msg: [['Message scripts', 'scripts', 'LinkedIn'], ['Who is due', 'pipe', '']],
    after: [['Accepted-note scripts', 'scripts', 'LinkedIn'], ['Pipeline', 'pipe', '']],
    replies: [['Reply scripts', 'scripts', 'Replies'], ['Who is due', 'pipe', '']],
    disc: [['Call scripts', 'scripts', 'Calls'], ['Pipeline', 'pipe', '']],
    res: [['Search prompts', 'find', ''], ['Add in Pipeline', 'pipe', '']],
    content: [['Ready-to-post', 'content', 'ready'], ['AI prompts', 'prompts', '']],
    partner: [['Network', 'partners', ''], ['Email scripts', 'scripts', 'Email']],
    trk: [['Open Pipeline', 'pipe', '']]
  }
};
const FULL_LINKS = {
  optimai: {
    out: [['Find people', 'find', 'LinkedIn people'], ['Outreach scripts', 'scripts', 'LinkedIn'], ['Email scripts', 'scripts', 'Email'], BT],
    fu: [['Reply scripts', 'scripts', 'Replies'], ['Who is due', 'pipe', '']],
    conv: [['Call scripts', 'scripts', 'Calls'], ['Objection scripts', 'scripts', 'Objections'], ['Pipeline', 'pipe', '']],
    part: [['Network', 'partners', ''], ['Stakeholder scripts', 'scripts', 'Partners']],
    trk: [['Open Pipeline', 'pipe', '']],
    cont: [['Ready-to-post', 'content', 'ready'], ['AI prompts', 'prompts', '']],
    part2: [['Network', 'partners', ''], ['Stakeholder scripts', 'scripts', 'Partners']],
    sales: [['Call scripts', 'scripts', 'Calls'], ['Pipeline', 'pipe', '']],
    pros: [['Search prompts', 'find', ''], ['Add in Pipeline', 'pipe', '']]
  },
  nudge: {
    out: [['Find people', 'find', 'LinkedIn people'], ['Outreach scripts', 'scripts', 'LinkedIn'], ['Email scripts', 'scripts', 'Email'], BT],
    deals: [['Reply scripts', 'scripts', 'Replies'], ['Who is due', 'pipe', '']],
    rel: [['Network', 'partners', ''], ['Email scripts', 'scripts', 'Email']],
    crm: [['Open Pipeline', 'pipe', '']],
    xr: [['Search prompts', 'find', ''], ['Add in Pipeline', 'pipe', '']],
    xo: [['Find people', 'find', 'LinkedIn people'], ['Outreach scripts', 'scripts', 'LinkedIn'], BT],
    xf: [['Reply scripts', 'scripts', 'Replies'], ['Pipeline', 'pipe', '']],
    xc: [['Ready-to-post', 'content', 'ready'], ['Newsletter scripts', 'scripts', 'Newsletter'], ['AI prompts', 'prompts', '']],
    xl: [['Network', 'partners', ''], ['Email scripts', 'scripts', 'Email']]
  }
};
function liteLinks(pb, id, cls) {
  const l = ((lite() ? LITE_LINKS : FULL_LINKS)[pb] || {})[id] || [];
  return l.length ? `<div class="lnks">${l.map((x, i) => `<button class="b ${i === 0 && cls ? 'p' : ''} sm" data-act="lgo" data-pb="${pb}" data-to="${x[1]}" data-g="${esc(x[2])}">${esc(x[0])} →</button>`).join('')}</div>` : '';
}


const BADGES = [
  ['first', '✨', 'First Spark', 'Add your first prospect', s => s.prospects >= 1],
  ['ten', '🧭', 'Pipeline Builder', '10 prospects tracked', s => s.prospects >= 10],
  ['fifty', '🏗️', 'Pipeline Machine', '50 prospects tracked', s => s.prospects >= 50],
  ['core', '✅', 'Core Complete', 'Finish the full Core Outreach 60', s => s.coreDays >= 1],
  ['full', '💪', 'Full Day', 'Core plus every extra in one day', s => s.fullDays >= 1],
  ['s3', '🔥', 'On a Roll', '3-day streak', s => s.best >= 3],
  ['s5', '🗓️', 'Perfect Week', '5-day streak', s => s.best >= 5],
  ['s10', '⚡', 'Ten Straight', '10-day streak', s => s.best >= 10],
  ['s20', '🚀', 'Unstoppable', '20-day streak', s => s.best >= 20],
  ['reply', '💬', 'First Reply', 'Someone replied', s => s.reachedReply >= 1],
  ['call', '📞', 'Call Booked', 'Book a call', s => s.tot.call >= 1 || s.reachedCall >= 1],
  ['prop', '📄', 'Proposal Out', 'Send a proposal', s => s.reachedProp >= 1],
  ['win', '🏆', 'First Win', 'Win a client', s => s.won >= 1],
  ['win3', '🥇', 'Hat-trick', 'Win 3 clients', s => s.won >= 3],
  ['o100', '💯', 'Century', '100 outreach messages', s => s.outreach >= 100],
  ['o500', '🌊', 'Outreach Legend', '500 outreach messages', s => s.outreach >= 500],
  ['partner', '🤝', 'Connected', 'Add a stakeholder, client or referral contact', s => s.partners >= 1],
  ['partner5', '🕸️', 'Connector', '5 stakeholders', s => s.partners >= 5],
  ['refer', '🎁', 'Referral Received', 'Receive a referral', s => s.referrals >= 1],
  ['post10', '📣', 'Voice', 'Publish 10 posts', s => s.tot.post >= 10],
  ['review', '🪞', 'Reflective', 'Complete a weekly review', s => s.reviews >= 1],
  ['launch', '🛫', 'Launched', 'Tick 5 launch items', s => s.launch >= 5],
  ['goal', '🎯', 'Goal Getter', 'Complete a goal', s => s.goalsDone >= 1],
  ['pub', '📝', 'In Print', 'Publish a content idea', s => s.published >= 1],
  ['voice', '✏️', 'Your Voice', 'Edit a playbook script', s => s.scriptEdits >= 1],
  ['lite1', '✈️', 'Boarding', 'Finish a Lite day', s => s.liteDays >= 1],
  ['lite3', '🧳', 'Carry-on', '3 Lite days done', s => s.liteDays >= 3],
  ['lite7', '🌏', 'Jet Setter', '7 Lite days done', s => s.liteDays >= 7],
  ['litefull', '🌴', 'Beach Hustle', 'Lite core plus every optional in one day', s => s.liteFull >= 1],
  ['fifteen', '🗂️', 'Fifteen', 'Import a full day of 15 from your Sheet', s => s.batch15 >= 1],
  ['bweek', '📦', 'Batch Week', 'Load 75 contacts from one Batch', s => s.batchWeek >= 75],
  ['ch1', '🔗', 'Challenge Accepted', 'Finish Day 1 of the LinkedIn Challenge', s => s.liDone >= 1],
  ['ch10', '🔟', 'Ten Days In', '10 LinkedIn Challenge days done', s => s.liDone >= 10],
  ['ch30', '📈', 'Thirty Days In', '30 LinkedIn Challenge days done', s => s.liDone >= 30],
  ['ch60', '🏔️', 'Sixty Days In', '60 LinkedIn Challenge days done', s => s.liDone >= 60],
  ['ch90', '👑', 'LinkedIn Legend', 'Finish all 90 LinkedIn Challenge days', s => s.liDone >= 90],
  ['wrap5', '🧾', 'Closer of the Loop', 'Finish 5 Wrap-ups', s => s.wrapDays >= 5],
  ['perfect', '🌟', 'Full House', 'Tick every block in a day', s => s.perfectDays >= 1],
  ['lv5', '☔', 'Rainmaker', 'Reach level 5', s => s.lv >= 5]
];

const METRICS = Object.assign({ outreach: 'Outreach (all channels)' }, CT, { prospects: 'Prospects added', loaded: 'Contacts loaded', lidays: 'Challenge days', proposal: 'Proposals sent', won: 'Wins' });
const METRIC_HELP = {
  loaded: 'Contacts imported from your Sheet on the Batch page. Ticking Load today’s 15 happens automatically when the import reaches your daily number.',
  lidays: 'LinkedIn Challenge days you have marked done.',
  outreach: 'Counts every LinkedIn request, email and outreach message you log, from any channel.',
  res: 'Counts automatically each time you add a prospect on the Pipeline tab, plus anything you add with + on the Today scorecard. Use it for prospects researched and qualified.',
  req: 'LinkedIn connection requests. Counts when you add a LinkedIn prospect at a stage past Discovered, press Log touch on a first message, or use + on the scorecard.',
  email: 'Emails sent. Counts when you add an email prospect past Discovered, press Log touch on a first message, or use + on the scorecard.',
  sent: 'Personalised outreach messages sent (Nudge). Counts on LinkedIn and email first touches, or with + on the scorecard.',
  reply: 'Replies received. Press They replied on a prospect, or use + on the scorecard.',
  call: 'Calls booked. Use + on the scorecard when a call is booked.',
  fu: 'Follow-ups sent. Counts each time you press Log touch after the first message.',
  partner: 'Stakeholder touches. Counts when you press Contacted today on the Network tab, plus the Lite stakeholder item.',
  post: 'Posts published. Counts when you set a post idea to Published on the Content tab, or use + on the scorecard.',
  hrs: 'Hours logged, entered with + on the scorecard.',
  prospects: 'Prospects you have added to the Pipeline.',
  proposal: 'Prospects that reached the Proposal sent stage.',
  won: 'Prospects that reached the Won stage.'
};

/* ---------- state ---------- */
const defaultGoals = () => [
  { id: uid(), title: 'Land the first client', metric: 'won', target: 1, period: 'all' },
  { id: uid(), title: 'Book 5 discovery calls', metric: 'call', target: 5, period: 'all' }];

function norm(o) {
  o = o || {};
  const s = Object.assign({ prospects: [], partners: [], days: {}, reviews: {}, tasks: [], plan: {}, planSeeded: {}, rec: {}, launch: {}, scripts: [], scriptEdits: {}, ideaState: {}, ideasUser: [], badges: {}, carried: {}, meta: {}, updatedAt: 0 }, o);
  s.settings = Object.assign({ pb: 'optimai', launchMon: '2026-11-02', dailyN: 15, liteN: 5, minimal: false, map: {} }, s.settings || {});
  if (!s.settings.map || typeof s.settings.map !== 'object') s.settings.map = {};
  s.batch = Object.assign({ cur: null, hist: [], seen: {} }, s.batch && typeof s.batch === 'object' ? s.batch : {});
  if (!Array.isArray(s.batch.rot) || !s.batch.rot.length) s.batch.rot = [['Batch 1', 'Business owners', 'optimai', 'Accounting and bookkeeping'], ['Batch 2', 'Agency owners', 'per', 'Recruitment'], ['Batch 3', 'Business owners', 'optimai', 'Trades'], ['Batch 4', 'Senior creative staff', 'nudge', 'Design and creative studios'], ['Batch 5', 'Agency owners', 'per', 'Marketing and PR'], ['Batch 6', 'Business owners', 'optimai', 'Professional services'], ['Batch 7', 'Mixed', 'nudge', 'SaaS and tech (founders and agency owners)'], ['Batch 8', 'Mixed', 'per', 'Repeat the industry with the most replies']];
  if (!Array.isArray(s.batch.hist)) s.batch.hist = []; if (!s.batch.seen || typeof s.batch.seen !== 'object') s.batch.seen = {};
  s.settings.find = Object.assign({ city: 'Melbourne', optimai: { industry: 'accounting', role: 'owner' }, nudge: { industry: 'SaaS', role: 'founder' } }, s.settings.find || {});
  s.settings.start = Object.assign({ optimai: s.settings.launchMon, nudge: s.settings.launchMon }, s.settings.start || {});
  s.lite = Object.assign({ on: false, since: '', days: {}, log: [] }, s.lite && typeof s.lite === 'object' ? s.lite : {});
  if (!s.lite.days || typeof s.lite.days !== 'object') s.lite.days = {}; if (!Array.isArray(s.lite.log)) s.lite.log = [];
  s.li = Object.assign({ done: {}, skip: {}, prof: {}, wlog: {} }, s.li && typeof s.li === 'object' ? s.li : {});
  ['done', 'skip', 'prof', 'wlog'].forEach(k => { if (!s.li[k] || typeof s.li[k] !== 'object' || Array.isArray(s.li[k])) s.li[k] = {}; });
  if (!s.d90 || typeof s.d90 !== 'object' || Array.isArray(s.d90)) s.d90 = {};
  if (!PB[s.settings.pb]) s.settings.pb = 'optimai';
  if (!Array.isArray(s.goals)) s.goals = defaultGoals();
  ['prospects', 'partners', 'tasks', 'scripts', 'ideasUser', 'promptsUser'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  s.prospects.forEach(p => {
    p.id = p.id || uid(); p.pb = PB[p.pb] ? p.pb : 'optimai'; p.touches = p.touches || 0;
    if (p.score === undefined) p.score = '';
    if (!Array.isArray(p.hist) || !p.hist.length) p.hist = [{ stage: p.stage || 'Discovered', date: '' }];
    p.created = p.created || '';
    p.email = p.email || ''; p.phone = p.phone || ''; p.li = p.li || '';
  });
  s.partners.forEach(p => { p.id = p.id || uid(); p.pb = (p.pb === 'optimai' || p.pb === 'nudge') ? p.pb : 'both'; p.email = p.email || ''; p.phone = p.phone || ''; });
  s.tasks.forEach(t => { t.id = t.id || uid(); if (t.note === undefined) t.note = ''; if (!t.created) t.created = t.due || ''; });
  Object.keys(s.days).forEach(dt => {
    const d = s.days[dt] || (s.days[dt] = {});
    d.n = d.n || {};
    if (!d.np || typeof d.np !== 'object') {
      d.np = {}; const own = PBS.filter(p => Object.keys(d.c || {}).some(k => k.startsWith(p + ':')));
      Object.keys(d.n).forEach(k => { const q = (k === 'req' || k === 'email') ? 'optimai' : (k === 'sent' || k === 'hrs') ? 'nudge' : (own.length === 1 ? own[0] : 'optimai'); (d.np[q] = d.np[q] || {})[k] = d.n[k]; });
    }
    const c = {};
    Object.keys(d.c || {}).forEach(k => { c[k.includes(':') ? k : 'optimai:' + k] = d.c[k]; });
    d.c = c; delete d.next;
  });
  Object.keys(s.reviews).forEach(w => { const r = s.reviews[w]; if (r && !PBS.some(p => r[p])) s.reviews[w] = { optimai: r }; });
  return s;
}

let S;
(function init() {
  try { const r = localStorage.getItem(KEY); if (r) { S = norm(JSON.parse(r)); return; } } catch (e) {}
  try { const o = localStorage.getItem(OLDKEY); if (o) { S = norm(JSON.parse(o)); return; } } catch (e) {}
  S = norm({});
})();

const ui = { paste: '', pmap: {}, bres: null, bedit: false, bmapOpen: false, fg: '', nt: '', npb: 'cur', lo: 0, pq: '', ppb: 'cur', rs: false, rsKeep: true, rsGoals: true, date: '', term: '', gq: '', tab: 'dash', q: '', sf: '', pbf: 'cur', revWk: '', libPb: '', libQ: '', libSec: '', libView: 'plan', ctab: 'ideas', ik: '', is: '', iw: false, iq: '', ipb: 'cur', sg: '', sq: '', spf: 'cur', ask: '', edit: null, fill: null, fillVals: {}, focus: null, menu: false, pal: { open: false, q: '', sel: 0, res: [] } };
let dirty = false, pushTimer = null;

function setStatus(t) { const e = $('#sync'); if (e) e.textContent = t; }
function save() {
  S.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  dirty = true; setStatus('Saving…');
  clearTimeout(pushTimer); pushTimer = setTimeout(push, 700);
}
async function push() {
  try {
    const r = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S) });
    if (!r.ok) throw new Error(r.status);
    dirty = false; setStatus('Saved ' + new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }));
  } catch (e) { setStatus('Offline: saved on this device'); }
}
async function pull(first) {
  try {
    const r = await fetch('/api/state', { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const o = await r.json();
    if (o && Array.isArray(o.prospects)) {
      if ((o.updatedAt || 0) > (S.updatedAt || 0) && !dirty) {
        S = norm(o); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
        evalBadges(true); render(); setStatus('Synced');
      } else if ((S.updatedAt || 0) > (o.updatedAt || 0)) { dirty = true; push(); }
      else setStatus('Saved');
    } else if (first) { S.updatedAt = S.updatedAt || Date.now(); dirty = true; push(); }
  } catch (e) { setStatus('Offline: saved on this device'); }
}

/* ---------- derived data ---------- */
const day = d => S.days[d] || (S.days[d] = { c: {}, n: {} });
const ck = (pb, k) => pb + ':' + k;
function coreMins(date, pb) { const d = S.days[date]; return d ? PB[pb].core.reduce((a, c) => a + (d.c[ck(pb, c[0])] ? c[2] : 0), 0) : 0; }
function coreDone(date, pb) { const d = S.days[date]; return !!d && PB[pb].core.every(c => d.c[ck(pb, c[0])]); }
function fullDone(date, pb) { const d = S.days[date]; return coreDone(date, pb) && PB[pb].extra.every(c => d.c[ck(pb, c[0])]); }
const dayComplete = date => PBS.some(pb => coreDone(date, pb)) || liteDone(date);

function dayXP(date) {
  const d = S.days[date]; let x = 0;
  if (d) {
    PBS.forEach(pb => {
      PB[pb].core.forEach(c => { if (d.c[ck(pb, c[0])]) x += CORE_XP; });
      PB[pb].extra.forEach(c => { if (d.c[ck(pb, c[0])]) x += EXTRA_XP; });
      if (coreDone(date, pb)) x += COREBONUS;
      if (fullDone(date, pb)) x += FULLBONUS;
    });
    Object.keys(d.n).forEach(k => { x += (XPC[k] || 0) * d.n[k]; });
  }
  x += sharedXP(date);
  x += S.tasks.filter(t => t.done && t.doneOn === date).length * 5;
  return x;
}
const maxIdx = p => Math.max(-1, ...p.hist.map(h => ORD.indexOf(h.stage)), ORD.indexOf(p.stage));
const reached = (p, stage) => maxIdx(p) >= ORD.indexOf(stage);
function reviewDone(wk, pb) { const r = (S.reviews[wk] || {})[pb] || {}; return Object.keys(r).filter(k => String(r[k]).trim()).length >= 4; }
function calcXP() {
  const dates = new Set(Object.keys(S.days)); S.tasks.forEach(t => { if (t.doneOn) dates.add(t.doneOn); });
  let x = 0; dates.forEach(d => { x += dayXP(d); }); Object.keys(S.lite.days).forEach(d => { x += liteXP(d); });
  S.prospects.forEach(p => { const i = maxIdx(p); x += Math.max(i >= 0 ? SXP[ORD[i]] : 0, p.stage === 'Lost' ? SXP.Lost : 0); });
  x += Object.values(S.rec).filter(Boolean).length * 10;
  x += Object.values(S.launch).filter(Boolean).length * 10;
  Object.keys(S.reviews).forEach(wk => PBS.forEach(pb => { if (reviewDone(wk, pb)) x += 20; }));
  S.partners.forEach(p => { x += 5 + (p.rec || 0) * 10; });
  Object.keys(S.ideaState).forEach(id => { const st = S.ideaState[id]; if (st.status === 'Published') { const it = ideaById(id), kd = it ? it.kind : '', k = (['article', 'linkedin', 'substack'].includes(kd) || id.startsWith('n-art') || id.startsWith('o-art')) ? 15 : (kd === 'newsletter' || id.includes('news') ? 12 : 0); x += k; } });
  x += Object.keys(S.scriptEdits).length * 5;
  return x;
}
const levelOf = xp => { const lv = Math.floor(Math.sqrt(xp / 100)) + 1; return { lv, cur: 100 * (lv - 1) ** 2, next: 100 * lv * lv, name: RANKS[Math.min(lv, RANKS.length) - 1] }; };

function sumRange(from, to) {
  const o = {}; Object.keys(S.days).forEach(dt => { if (dt >= from && dt <= to) { const n = S.days[dt].n; for (const k in n) o[k] = (o[k] || 0) + n[k]; } });
  return o;
}
function sumRangePb(from, to, pb) {
  const o = {}; Object.keys(S.days).forEach(dt => { if (dt >= from && dt <= to) { const n = (S.days[dt].np || {})[pb] || {}; for (const k in n) o[k] = (o[k] || 0) + n[k]; } });
  return o;
}
function streaks() {
  const t = today(); let cur = 0, d = t;
  if (!dayComplete(t)) d = addD(t, -1);
  for (let i = 0; i < 400; i++) { if (dayComplete(d)) cur++; else if (!isWeekend(d)) break; d = addD(d, -1); }
  const keys = Object.keys(S.days).sort(); let best = 0, run = 0;
  if (keys.length) for (let d2 = keys[0]; d2 <= t; d2 = addD(d2, 1)) {
    if (dayComplete(d2)) { run++; best = Math.max(best, run); } else if (isWeekend(d2) || d2 === t) continue; else run = 0;
  }
  return { cur, best: Math.max(best, cur) };
}
function range(period) {
  const t = today();
  if (period === 'week') { const m = mondayOf(t); return [m, addD(m, 6)]; }
  if (period === 'month') return [t.slice(0, 8) + '01', t.slice(0, 8) + '31'];
  return ['0000-00-00', '9999-99-99'];
}
function metricVal(metric, period) {
  const [a, b] = range(period);
  if (metric === 'outreach') return outreachOf(sumRange(a, b));
  if (metric === 'loaded') return S.prospects.concat(S.partners).filter(p => p.bid && p.created && p.created >= a && p.created <= b).length;
  if (metric === 'lidays') return Object.values(S.li.done).filter(d => d >= a && d <= b).length;
  if (metric === 'prospects') return S.prospects.filter(p => p.created >= a && p.created <= b && p.created).length + (period === 'all' ? S.prospects.filter(p => !p.created).length : 0);
  if (metric === 'proposal' || metric === 'won') {
    const st = metric === 'won' ? 'Won' : 'Proposal sent';
    if (period === 'all') return S.prospects.filter(p => reached(p, st)).length;
    return S.prospects.filter(p => p.hist.some(h => h.stage === st && h.date >= a && h.date <= b && h.date)).length;
  }
  return sumRange(a, b)[metric] || 0;
}
function metricValPb(metric, period, pb) {
  const [a, b] = range(period), L = S.prospects.filter(p => p.pb === pb);
  if (metric === 'outreach') return outreachOf(sumRangePb(a, b, pb));
  if (metric === 'loaded') return L.concat(S.partners.filter(p => p.pb === pb)).filter(p => p.bid && p.created && p.created >= a && p.created <= b).length;
  if (metric === 'lidays') return Object.values(S.li.done).filter(d => d >= a && d <= b).length;
  if (metric === 'prospects') return L.filter(p => p.created && p.created >= a && p.created <= b).length;
  if (metric === 'proposal' || metric === 'won') {
    const st = metric === 'won' ? 'Won' : 'Proposal sent';
    if (period === 'all') return L.filter(p => reached(p, st)).length;
    return L.filter(p => p.hist.some(h => h.stage === st && h.date && h.date >= a && h.date <= b)).length;
  }
  return sumRangePb(a, b, pb)[metric] || 0;
}
function stats() {
  const xp = calcXP(), L = levelOf(xp), sk = streaks(), tot = sumRange('0000', '9999');
  let coreDays = 0, fullDays = 0;
  Object.keys(S.days).forEach(dt => PBS.forEach(pb => { if (coreDone(dt, pb)) coreDays++; if (fullDone(dt, pb)) fullDays++; }));
  const liteKeys = Object.keys(S.lite.days), liteDays = liteKeys.filter(liteDone).length, liteFull = liteKeys.filter(d => PBS.some(pb => liteFullDone(d, pb))).length;
  const wk = Object.keys(S.reviews).reduce((a, w) => a + PBS.filter(pb => reviewDone(w, pb)).length, 0);
  const goalsDone = S.goals.filter(g => metricVal(g.metric, g.period) >= g.target).length;
  return {
    liteDays, liteFull, xp, lv: L.lv, L, streak: sk.cur, best: sk.best, tot, coreDays, fullDays,
    prospects: S.prospects.length, reachedReply: S.prospects.filter(p => reached(p, 'Replied')).length,
    reachedCall: S.prospects.filter(p => reached(p, 'Call booked')).length, reachedProp: S.prospects.filter(p => reached(p, 'Proposal sent')).length,
    won: S.prospects.filter(p => reached(p, 'Won')).length, outreach: (tot.req || 0) + (tot.email || 0) + (tot.sent || 0),
    partners: S.partners.length, referrals: S.partners.reduce((a, p) => a + (p.rec || 0), 0), reviews: wk,
    liDone: liDoneCount(), loadDays: xDays('load'), wrapDays: xDays('upd') , perfectDays: Object.keys(S.days).filter(perfectDay).length, batch15: batchDay(batchN0()), batchWeek: batchWeekMax(),
    launch: Object.values(S.launch).filter(Boolean).length, goalsDone, published: Object.values(S.ideaState).filter(x => x.status === 'Published').length, scriptEdits: Object.keys(S.scriptEdits).length
  };
}

/* ---------- feedback ---------- */
function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; $('#toasts').appendChild(e); setTimeout(() => e.remove(), 3300); }
function confetti() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confetti'; const cols = ['#7c3aed', '#c026d3', '#f59e0b', '#10b981', '#0ea5e9', '#ef4444'];
  for (let i = 0; i < 48; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % 6]};animation-delay:${Math.random() * .4}s;animation-duration:${1.4 + Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)`; c.appendChild(s); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
}
function evalBadges(silent) {
  const st = stats(); let any = false;
  BADGES.forEach(b => { if (!S.badges[b[0]] && b[4](st)) { S.badges[b[0]] = today(); any = true; if (!silent) { toast('🏅 Badge unlocked: ' + b[2]); confetti(); } } });
  const lv = st.lv;
  if (S.meta.level === undefined) S.meta.level = lv;
  else if (lv > S.meta.level) { S.meta.level = lv; if (!silent) { toast('⬆️ Level ' + lv + ': ' + st.L.name); confetti(); } any = true; }
  else if (lv < S.meta.level) { S.meta.level = lv; any = true; }
  return any;
}
// run a mutation, then save, show XP gained, celebrate, re-render
function act(fn) {
  const t = vdate(), pb = S.settings.pb, bx = calcXP(), bc = coreDone(t, pb);
  const r = fn(); if (r === false) return;
  const ax = calcXP();
  if (ax > bx) toast('+' + (ax - bx) + ' XP');
  if (!bc && coreDone(t, pb)) { toast('🎉 Core Outreach complete!'); confetti(); }
  evalBadges(false); save(); render();
}

/* ---------- plan / tasks ---------- */
function seedPlan() {
  const t = today(); let ch = false;
  Object.keys(S.plan).forEach(dt => {
    if (dt <= t && !S.planSeeded[dt]) {
      (S.plan[dt] || []).forEach(x => { if (x && x.trim()) S.tasks.push({ id: uid(), text: x.trim(), due: dt, done: false, doneOn: '', src: 'plan', note: '', created: t }); });
      S.planSeeded[dt] = true; ch = true;
    }
  });
  if (ch) save();
}
const todaysTasks = () => { const t = today(); return S.tasks.filter(x => (!x.done && x.due <= t) || (x.done && x.doneOn === t)).sort((a, b) => (a.done - b.done) || (a.due < b.due ? -1 : 1)); };

/* ---------- views ---------- */
const TABS = [['today', 'Today'], ['pipe', 'Pipeline'], ['partners', 'Network'], ['scripts', 'Scripts'], ['progress', 'Progress'], ['review', 'Review'], ['book', 'Playbook']];
const bar = (v, t, ok) => `<div class="bar ${ok ? 'ok' : ''}"><i style="width:${Math.min(100, t ? Math.round(v / t * 100) : 0)}%"></i></div>`;
const pbChip = k => `<span class="pbchip pb-${k}">${esc(PB[k].name.split(' ')[0])}</span>`;
const pbTag = p => PBS.length && `<span class="pill">${esc(PB[p].name)}</span>`;

const vdate = () => ui.date || today();
const relDay = d => { const t = today(); if (d === t) return 'Today'; if (d === addD(t, -1)) return 'Yesterday'; if (d === addD(t, 1)) return 'Tomorrow'; return fmt(d, { weekday: 'long' }); };
function tasksFor(date) {
  const t = today();
  if (date === t) return todaysTasks();
  if (date < t) return S.tasks.filter(x => x.doneOn === date || (!x.done && x.due === date));
  return S.tasks.filter(x => !x.done && x.due === date);
}
const SRC = { manual: 'Added by you', plan: 'Planned as one of the three actions', carry: 'Carried over from a missed core item' };
function detailHTML(pb, key, label) {
  const D = G.detail[pb + ':' + key]; if (!D) return '';
  const links = (D.links || []).map(l => `<button type="button" class="b" data-act="termgo" data-pb="${l[0]}" data-sec="${l[1]}">${esc(PB[l[0]].name.split(' ')[0])} §${l[1]}: ${esc(l[2])}</button>`).join('');
  return `<details class="more"><summary>${label || 'More detail'}</summary><div class="mbody"><p>${gl(D.what)}</p>${D.steps ? `<h5>How to do it</h5><ol>${D.steps.map(x => `<li>${gl(x)}</li>`).join('')}</ol>` : ''}${D.done ? `<p><b>Done when:</b> ${gl(D.done)}</p>` : ''}${(D.tips || []).map(x => `<p class="tip"><b>Tip:</b> ${gl(x)}</p>`).join('')}${D.app ? `<p class="d">In the app: ${esc(D.app)}</p>` : ''}${links ? `<div class="chips">${links}</div>` : ''}</div></details>`;
}
function taskRow(t) {
  const late = !t.done && t.due < today(), core = t.core ? t.core.split(':') : null;
  const det = `<details class="more"><summary>Details</summary><div class="mbody"><div class="kv"><div><span class="d">Due</span><input type="date" data-act="tdue" data-id="${t.id}" value="${t.due}" aria-label="Due date"></div><div><span class="d">Where it came from</span>${esc(SRC[t.src] || SRC.manual)}${t.created ? `<span class="d">Created ${fmt(t.created)}</span>` : ''}</div></div><label class="l" for="tn_${t.id}" style="margin-top:8px">Notes: who, where, what done looks like</label><textarea id="tn_${t.id}" data-act="tnote" data-id="${t.id}" placeholder="Add detail so this task is not vague…">${esc(t.note || '')}</textarea>${core ? detailHTML(core[0], core[1], 'How to do this item') : ''}</div></details>`;
  return `<div class="card task ${t.done ? 'done' : ''} ${late ? 'late' : ''}"><div class="row"><label class="chk grow"><input type="checkbox" data-act="tt" data-id="${t.id}" ${t.done ? 'checked' : ''}><span class="t"><span class="tx">${esc(t.text)}</span>${late ? `<span class="tag">Carried over from ${fmt(t.due)}</span>` : ''}</span></label>${t.done ? '' : `<button class="b x" data-act="snooze" data-id="${t.id}">Tomorrow</button>`}<button class="b x" data-act="deltask" data-id="${t.id}" aria-label="Delete task">✕</button></div>${det}</div>`;
}
function dueList(date) {
  const t = today(), dt = date || t;
  if (dt > t) return S.prospects.filter(p => p.next === dt && !['Won', 'Lost'].includes(p.stage));
  return S.prospects.filter(p => p.next && p.next <= t && !['Won', 'Lost'].includes(p.stage)).sort((a, b) => a.next < b.next ? -1 : 1);
}
function vToday() {
  if (lite()) return vLite();
  const rt = today(), t = vdate(), isT = t === rt, fut = t > rt, past = t < rt, pb = S.settings.pb, P = PB[pb], d = S.days[t] || { c: {}, n: {} }, st = stats();
  const mins = coreMins(t, pb), dm = dayMins(t, pb), pct = Math.round(dm / DAY_TOTAL * 100), full = P.core.every(c => d.c[ck(pb, c[0])]);
  const nxt = nextWorking(t), plan = S.plan[nxt] || ['', '', ''], pi = planInfo(pb, t);
  const tasks = tasksFor(t), open = tasks.filter(x => !x.done).length;
  const due = isT || fut ? dueList(t) : [];
  const dis = fut ? 'disabled' : '';
  const row = (c, ex) => `<div class="card chkrow ${d.c[ck(pb, c[0])] ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="chk" data-k="${c[0]}" ${d.c[ck(pb, c[0])] ? 'checked' : ''} ${dis}><span class="t"><b>${c[1]}</b><span class="mins">${ex ? '+' : ''}${c[2]} min</span><span class="d">${gl(c[3])}</span></span></label>${detailHTML(pb, c[0])}${liteLinks(pb, c[0])}</div>`;
  let h = `<div class="datenav"><button class="b" data-act="dnav" data-d="-1" aria-label="Previous day">← ${esc(relDay(addD(t, -1)).slice(0, 9))}</button><div class="dn-mid"><b>${relDay(t)}</b><span class="d">${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</span></div><button class="b" data-act="dnav" data-d="1" aria-label="Next day">${esc(relDay(addD(t, 1)).slice(0, 9))} →</button></div>
 <div class="row" style="margin:6px 0 10px"><label class="l" for="dpick" style="margin:0">Go to date</label><input id="dpick" type="date" data-act="dpick" value="${t}" style="width:auto">${isT ? '' : '<button class="b p" data-act="dtoday">Back to today</button>'}</div>`;
  if (past) h += `<div class="notice">Looking back at ${fmt(t)}. You can still tick things you did that day and the totals will update.</div>`;
  if (fut) h += `<div class="notice">Planning view for ${fmt(t)}. You can see the focus, what is due and set the next three actions. Ticking opens on the day.</div>`;
  h += `<div class="card hero"><div class="ring" style="--p:${pct}"><span>${pct}%</span></div><div class="txt"><b>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</b><span class="d">${esc(pi.label)}</span><span class="d">${esc(P.focus[dow(t)])}</span><div class="chips"><span class="chip">🔥 ${st.streak}-day streak</span><span class="chip">⭐ ${dayXP(t)} XP ${isT ? 'today' : 'that day'}</span><span class="chip">${dm} of ${DAY_TOTAL} min</span><span class="chip">${full ? '✅ Core done' : 'Core ' + mins + ' of 60'}</span></div></div></div>`;
  h += `<p class="d" style="margin:-2px 0 10px">“Today” is the date on your device (${esc((Intl.DateTimeFormat().resolvedOptions().timeZone) || 'local time')}). It changes at midnight. Your plan’s Day 1 is set on the <button class="term" data-act="tab" data-k="roadmap">Roadmap</button> page.</p>`;

  const y = prevWorking(t), yd = S.days[y];
  if (isT && yd && !S.lite.days[y] && !S.carried[y] && !coreDone(y, pb) && (Object.values(yd.c).some(Boolean) || Object.values(yd.n).some(Boolean))) {
    const miss = P.core.filter(c => !yd.c[ck(pb, c[0])]);
    h += `<div class="card row"><div class="grow"><b>Missed on ${fmt(y)}</b><span class="d">${miss.map(c => esc(c[1])).join(', ')}</span></div><button class="b p" data-act="carry" data-y="${y}">Carry over to today</button><button class="b x" data-act="dismisscarry" data-y="${y}">Dismiss</button></div>`;
  }

  h += `<h2>Priorities and carry-overs <small>${open} open</small></h2>`;
  h += tasks.length ? tasks.map(taskRow).join('') : `<div class="card d">Nothing queued for ${isT ? 'today' : fmt(t)}. Add a task below or plan the three actions at the bottom.</div>`;
  h += `<div class="row"><input id="t_text" class="grow" placeholder="Add a task…" aria-label="Task text"><input id="t_due" type="date" value="${t >= rt ? t : rt}" style="width:150px" aria-label="Due date"><button class="b p" data-act="addtask">Add</button></div>`;

  if (!past) {
    h += `<h2>Follow-ups due <small>${due.length}</small></h2>`;
    h += due.length ? due.map(p => `<div class="card due"><div class="row"><div class="grow"><b>${esc(p.name)}</b> ${pbTag(p.pb)}<span class="d">${esc(p.biz)} · ${p.stage} · touch ${p.touches} of ${PB[p.pb].max} · due ${fmt(p.next)}</span>${contactLine(p)}</div>${fut ? '' : `<button class="b p" data-act="touch" data-id="${p.id}">Log touch</button><button class="b" data-act="replied" data-id="${p.id}">They replied</button>`}</div></div>`).join('') : `<div class="card d">Nothing due${fut ? ' on ' + fmt(t) : ''}. Add prospects on the Pipeline tab.</div>`;
  }

  if (!past || true) h += prepHTML(t, dis);
  h += `<h2>${BLK.core[0]} <small>${BLK.core[1]} min · ${esc(P.name)}</small></h2>` + bar(mins, 60, full) + (isT ? contactQueueHTML(t, pb, dis) : '') + `<p class="d" style="margin:-2px 0 8px">Tap “More detail” on any item for the full how-to from the playbook.</p>` + P.core.map(c => row(c, false)).join('');
  h += `<h2>${BLK.stretch[0]} <small>up to ${BLK.stretch[1]} min · 120-minute day · Stream 2: prospecting is first</small></h2>` + bar(Math.min(60, stretchMins(t, pb)), 60, stretchMins(t, pb) >= 60) + P.extra.map(c => row(c, true)).join('');
  h += liBlockHTML(t, dis, false);
  h += wrapHTML(t, dis);

  h += `<h2>${isT ? 'Today’s' : esc(relDay(t)) + '’s'} scorecard</h2><div class="grid">` + P.counters.map(k => `<div class="card ctr"><div class="d">${CT[k]}</div><div class="n">${d.n[k] || 0}</div><div class="btns"><button data-act="ctr" data-k="${k}" data-v="-1" aria-label="Minus ${CT[k]}" ${dis}>−</button><button data-act="ctr" data-k="${k}" data-v="1" aria-label="Plus ${CT[k]}" ${dis}>+</button></div></div>`).join('') + `</div>`;

  h += `<h2>Three actions for the next working day <small>${fmt(nxt)}</small></h2><p class="sub">These appear in your priorities list on ${fmt(nxt)}. Anything unfinished keeps carrying over until you tick it or move it.</p>`;
  h += [0, 1, 2].map(i => `<input data-act="plan" data-i="${i}" value="${esc(plan[i] || '')}" placeholder="${i + 1}." style="margin-bottom:6px" aria-label="Action ${i + 1}">`).join('');
  h += `<details class="card" style="margin-top:14px"><summary>Rules that never change (${esc(P.name)})</summary><ul>${P.rules.map(r => `<li>${gl(r)}</li>`).join('')}</ul></details>`;
  return h;
}

const scoreInfo = s => s === '' || s == null ? '' : (+s >= 75 ? '<span class="pill ok">Score ' + s + ' · approach</span>' : +s >= 55 ? '<span class="pill warn">Score ' + s + ' · nurture</span>' : '<span class="pill bad">Score ' + s + ' · drop</span>');
function contactLine(p) {
  const bits = [];
  if (p.email) bits.push(p.mail === 'no' ? `<span title="No cleared basis to email this person">${esc(p.email)} (not cleared)</span>` : `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`);
  if (p.phone) bits.push(`<a href="tel:${esc(p.phone.replace(/[^+\d]/g, ''))}">${esc(p.phone)}</a>`);
  if (p.li) bits.push(`<a href="${esc(/^https?:/i.test(p.li) ? p.li : 'https://' + p.li)}" target="_blank" rel="noopener">LinkedIn</a>`);
  return bits.length ? `<span class="contact">${bits.join(' · ')}</span>` : '';
}
function pCard(p) {
  const warn = p.ch === 'Email' && !p.email ? '<span class="pill warn">Add an email address</span>' : (p.email && p.mail !== 'no' && p.basis.startsWith('n/a') ? '<span class="pill bad">Record the email basis</span>' : '');
  const hasC = p.email || p.phone || p.li;
  return `<div class="card prospect"><div class="phead"><div class="grow"><b>${esc(p.name)}</b> ${pbTag(p.pb)}<span class="d">${esc(p.biz)}${p.role ? ' · ' + esc(p.role) : ''} · ${esc(p.seg)} · via ${esc(p.ch)}</span>${contactLine(p)}</div>
 <div class="pctl"><select data-act="stage" data-id="${p.id}" aria-label="Stage">${STAGES.map(s => `<option ${s === p.stage ? 'selected' : ''}>${s}</option>`).join('')}</select>
 <input type="date" data-act="due" data-id="${p.id}" value="${p.next || ''}" aria-label="Next follow-up">
 <button class="b" data-act="touch" data-id="${p.id}">Log touch</button><button class="b x" data-act="del" data-id="${p.id}" aria-label="Delete">✕</button></div></div>
 <div class="chips" style="margin:6px 0 2px">${scoreInfo(p.score)}${warn}<span class="pill">Touches ${p.touches}/${PB[p.pb].max}</span>${p.mail === 'no' ? '<span class="pill warn">LinkedIn only: email not cleared</span>' : ''}${p.dnc ? '<span class="pill bad">Do not contact</span>' : ''}${p.bid ? `<span class="pill">${esc(batchName(p.bid))}</span>` : ''}</div>
 <span class="d">Source: ${esc(p.src) || '—'} · Signal: ${esc(p.sig) || '—'} · Basis: ${esc(p.basis)}</span>
 <details class="more"><summary>${hasC ? 'Edit contact details' : 'Add contact details'}</summary><div class="mbody"><div class="form">
 <div><label class="l" for="em_${p.id}">Email</label><input id="em_${p.id}" type="email" inputmode="email" autocomplete="off" data-act="pf" data-f="email" data-id="${p.id}" value="${esc(p.email)}" placeholder="name@company.com"></div>
 <div><label class="l" for="ph_${p.id}">Phone</label><input id="ph_${p.id}" type="tel" inputmode="tel" autocomplete="off" data-act="pf" data-f="phone" data-id="${p.id}" value="${esc(p.phone)}" placeholder="0400 000 000"></div>
 <div><label class="l" for="li_${p.id}">LinkedIn URL</label><input id="li_${p.id}" type="url" inputmode="url" autocomplete="off" data-act="pf" data-f="li" data-id="${p.id}" value="${esc(p.li)}" placeholder="linkedin.com/in/…"></div>
 <div><label class="l" for="bs_${p.id}">Email basis (Spam Act)</label><select id="bs_${p.id}" data-act="pbasis" data-id="${p.id}">${BASIS.map(b => `<option ${b === p.basis ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div></div>
 <p class="d">Only email an address that is published for the person’s role or that they gave you, and record where you found it in the source field.</p>${p.dnc ? '' : `<button class="b x" data-act="dnc" data-id="${p.id}">Mark do not contact</button>`}</div></details>
 <textarea data-act="note" data-id="${p.id}" placeholder="Notes: workflow, hours per week, tools, objections" style="margin-top:6px;min-height:44px">${esc(p.note)}</textarea></div>`;
}
function filtered() {
  const pb = S.settings.pb, q = ui.q.toLowerCase();
  return S.prospects.filter(p => (ui.pbf === 'all' || p.pb === pb) && (!ui.sf || p.stage === ui.sf) && (!q || (p.name + ' ' + p.biz + ' ' + p.src + ' ' + p.sig + ' ' + p.note + ' ' + p.email + ' ' + p.phone + ' ' + (p.role || '') + ' ' + (p.persona || '') + ' ' + (p.industry || '')).toLowerCase().includes(q)));
}
function plist() {
  const l = filtered();
  const cnt = STAGES.map(s => [s, l.filter(p => p.stage === s).length]).filter(x => x[1]);
  return `<div class="row" style="margin-bottom:8px">${cnt.map(([s, n]) => `<span class="pill">${s} ${n}</span>`).join('')}</div>` + (l.length ? l.map(pCard).join('') : '<div class="card d">No prospects match. Qualify five today.</div>');
}
function vPipe() {
  const pb = S.settings.pb, P = PB[pb], n = filtered().length;
  return `<h2>Add a prospect <small>${esc(P.name)}</small></h2><div class="form">
 <div><label class="l">Name</label><input id="f_name"></div><div><label class="l">Business</label><input id="f_biz"></div>
 <div><label class="l" for="f_email">Email</label><input id="f_email" type="email" inputmode="email" autocomplete="off"></div>
 <div><label class="l" for="f_phone">Phone</label><input id="f_phone" type="tel" inputmode="tel" autocomplete="off"></div>
 ${lite() ? '</div><details class="more"><summary>More details (optional)</summary><div class="form">' : ''}<div><label class="l" for="f_li">LinkedIn URL</label><input id="f_li" type="url" inputmode="url" autocomplete="off"></div>
 <div><label class="l">Segment</label><select id="f_seg">${P.segs.map(s => `<option>${esc(s)}</option>`).join('')}</select></div>
 <div><label class="l">Source (link or where you found them)</label><input id="f_src"></div>
 <div><label class="l">Observed signal or gap (fact only)</label><input id="f_sig"></div>
 <div><label class="l">Score /100 (75+ approach, 55–74 nurture)</label><input id="f_score" type="number" min="0" max="100" inputmode="numeric"></div>
 <div><label class="l">Channel</label><select id="f_ch">${CHANNELS.map(s => `<option>${s}</option>`).join('')}</select></div>
 <div><label class="l">Email basis (Spam Act)</label><select id="f_basis">${BASIS.map(s => `<option>${s}</option>`).join('')}</select></div>
 <div><label class="l">Stage</label><select id="f_stage">${STAGES.map(s => `<option>${s}</option>`).join('')}</select></div></div>${lite() ? '</details>' : ''}
 <button class="b p" data-act="add">Add prospect</button>
 <h2>Pipeline <small id="pcount">${n}</small></h2>
 <div class="form"><div><label class="l">Search</label><input id="q" value="${esc(ui.q)}" placeholder="Name, business, note…"></div>
 <div><label class="l">Show</label><select data-act="pbf"><option value="cur" ${ui.pbf === 'cur' ? 'selected' : ''}>${esc(P.name)} only</option><option value="all" ${ui.pbf === 'all' ? 'selected' : ''}>Both playbooks</option></select></div>
 <div><label class="l">Stage</label><select data-act="sf"><option value="">All stages</option>${STAGES.map(s => `<option ${ui.sf === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
 <div id="plist">${plist()}</div>`;
}

const STK_TYPES = ['Client', 'Referral partner', 'Agency partner', 'Introducer', 'Program or community', 'Supplier', 'Other stakeholder'];
function vPartners() {
  const pb = S.settings.pb, all = S.partners, types = [...new Set(all.map(p => p.type || 'Other stakeholder'))];
  const list = all.filter(p => (!ui.nt || (p.type || 'Other stakeholder') === ui.nt) && (ui.npb === 'all' || p.pb === 'both' || p.pb === pb));
  let h = `<p class="sub" style="margin-top:12px">Everyone who is not a prospect but matters to your pipeline: clients, referral partners, agency partners, introducers and community or program contacts. One touch a day keeps the network warm. Contacted today counts toward your Stakeholder touches.</p>`;
  h += `<div class="form"><div><label class="l" for="p_name">Name</label><input id="p_name"></div><div><label class="l" for="p_type">Type</label><input id="p_type" list="stktypes" placeholder="Client, referral partner…"><datalist id="stktypes">${STK_TYPES.map(x => `<option value="${x}">`).join('')}</datalist></div><div><label class="l" for="p_pb">Relevant to</label><select id="p_pb"><option value="both">Both playbooks</option><option value="optimai" ${pb === 'optimai' ? 'selected' : ''}>OptimAI</option><option value="nudge" ${pb === 'nudge' ? 'selected' : ''}>Nudge Digital</option></select></div><div><label class="l" for="p_email">Email</label><input id="p_email" type="email" inputmode="email"></div><div><label class="l" for="p_phone">Phone</label><input id="p_phone" type="tel" inputmode="tel"></div><div><label class="l" for="p_next">Next action</label><input id="p_next"></div></div><button class="b p" data-act="addp">Add to network</button>`;
  h += `<h2>Network <small>${list.length}</small></h2><div class="chips" style="margin:0 0 8px"><button class="chip ${!ui.nt ? 'on' : ''}" data-act="ntype" data-k="">All</button>${types.map(x => `<button class="chip ${ui.nt === x ? 'on' : ''}" data-act="ntype" data-k="${esc(x)}">${esc(x)} (${all.filter(p => (p.type || 'Other stakeholder') === x).length})</button>`).join('')}<button class="chip ${ui.npb === 'all' ? 'on' : ''}" data-act="npb" data-k="${ui.npb === 'all' ? 'cur' : 'all'}">${ui.npb === 'all' ? 'Showing both playbooks' : 'Show both playbooks'}</button></div>`;
  h += list.length ? list.map(p => `<div class="card"><div class="row"><div class="grow"><b>${esc(p.name)}</b> <span class="pill">${esc(p.type) || 'Stakeholder'}</span> ${p.pb === 'both' ? '<span class="pill">Both</span>' : pbChip(p.pb)}<span class="d">${esc([p.role, p.biz].filter(Boolean).join(' · '))}${p.role || p.biz ? ' · ' : ''}Last contact: ${p.last ? fmt(p.last) : '—'} · Next: ${esc(p.next) || '—'}</span>${contactLine(p)}</div><button class="b p" data-act="ptouch" data-id="${p.id}">Contacted today</button><button class="b x" data-act="delp" data-id="${p.id}" aria-label="Remove">✕</button></div>
 <div class="row" style="margin-top:6px"><span class="d">Referrals sent <b>${p.sent || 0}</b></span><button class="b" data-act="pn" data-f="sent" data-id="${p.id}">+</button><span class="d" style="margin-left:10px">Received <b>${p.rec || 0}</b></span><button class="b" data-act="pn" data-f="rec" data-id="${p.id}">+</button></div>
 <input data-act="pnext" data-id="${p.id}" value="${esc(p.next)}" placeholder="Next action" style="margin-top:6px" aria-label="Next action"></div>`).join('') : '<div class="card d">Nobody here yet. Start with your last three clients, one referral partner (web developer, bookkeeper, IT provider) and one agency you respect.</div>';
  return h;
}

function weekTargets(pb) {
  return PB[pb].targets.map(([k, t]) => { const v = metricVal(k, 'week'); return `<div class="card"><div class="row"><b class="grow">${METRICS[k]}</b><span>${v} / ${t}</span></div>${bar(v, t, v >= t)}</div>`; }).join('');
}
function vProgress() {
  const st = stats(), pb = S.settings.pb, t = today(), P = PB[pb];
  let h = `<div class="two"><div class="card"><span class="d">Level ${st.lv}</span><div class="big">${st.L.name}</div>${bar(st.xp - st.L.cur, st.L.next - st.L.cur)}<span class="d">${st.xp} XP · ${st.L.next - st.xp} to level ${st.lv + 1}</span></div>
 <div class="card"><span class="d">Streak (weekdays, Core Outreach done)</span><div class="big">🔥 ${st.streak}</div><span class="d">Best: ${st.best} days · Core days: ${st.coreDays}</span></div></div>`;
  const start = addD(mondayOf(t), -21); let cells = '';
  for (let i = 0; i < 28; i++) {
    const dt = addD(start, i), m = Math.max(...PBS.map(p => coreMins(dt, p))), lv = m >= 60 ? 4 : m >= 40 ? 3 : m >= 20 ? 2 : m > 0 ? 1 : 0;
    cells += `<i class="${lv ? 'l' + lv : ''} ${dt > t ? 'f' : ''} ${dt === t ? 'td' : ''}" title="${fmt(dt)}: ${m} min"></i>`;
  }
  h += `<h2>Last 4 weeks <small>Mon to Sun</small></h2><div class="heat">${cells}</div>`;
  h += `<h2>This week <small>${esc(P.name)} · week of ${fmt(mondayOf(t))}</small></h2>${weekTargets(pb)}<p class="sub">${esc(P.targetNote)}</p>`;
  h += `<h2>Goals</h2>` + (S.goals.length ? S.goals.map(g => { const v = metricVal(g.metric, g.period), ok = v >= g.target; return `<div class="card"><div class="row"><b class="grow">${ok ? '✅ ' : ''}${esc(g.title)}</b><span>${v} / ${g.target}</span><button class="b x" data-act="delgoal" data-id="${g.id}" aria-label="Delete goal">✕</button></div>${bar(v, g.target, ok)}<span class="d">${METRICS[g.metric]} · ${g.period === 'all' ? 'all time' : g.period === 'week' ? 'this week' : 'this month'}</span></div>`; }).join('') : '<div class="card d">No goals yet.</div>');
  h += `<div class="form"><div><label class="l">Goal</label><input id="g_title" placeholder="e.g. 3 proposals this month"></div><div><label class="l">Measure</label><select id="g_metric" data-act="gmetric">${Object.keys(METRICS).map(k => `<option value="${k}">${METRICS[k]}</option>`).join('')}</select></div><div><label class="l">Target</label><input id="g_target" type="number" min="1" value="5"></div><div><label class="l">Period</label><select id="g_period"><option value="week">This week</option><option value="month">This month</option><option value="all">All time</option></select></div></div><p class="d" id="g_hint">${METRIC_HELP.outreach}</p><button class="b p" data-act="addgoal">Add goal</button>`;
  h += `<h2>Badges <small>${Object.keys(S.badges).length} of ${BADGES.length}</small></h2><div class="badges">` + BADGES.map(b => { const on = S.badges[b[0]]; return `<div class="card bdg ${on ? '' : 'off'}" title="${esc(b[3])}"><div class="e">${b[1]}</div><b>${b[2]}</b><span class="d">${on ? 'Earned ' + fmt(on) : esc(b[3])}</span></div>`; }).join('') + `</div>`;
  const w = sumRange(addD(t, -6), t), m = sumRange(addD(t, -29), t), all = st.tot;
  const rate = o => { const s = (o.req || 0) + (o.email || 0) + (o.sent || 0); return s ? Math.round((o.reply || 0) / s * 100) + '%' : '—'; };
  const crate = o => { const s = (o.req || 0) + (o.email || 0) + (o.sent || 0); return s ? (Math.round((o.call || 0) / s * 1000) / 10) + '%' : '—'; };
  h += `<h2>Activity</h2><table><tr><th></th><th>7 days</th><th>30 days</th><th>All</th></tr>` + Object.keys(CT).map(k => `<tr><td>${CT[k]}</td><td>${w[k] || 0}</td><td>${m[k] || 0}</td><td>${all[k] || 0}</td></tr>`).join('') + `<tr><td>Reply rate</td><td>${rate(w)}</td><td>${rate(m)}</td><td>${rate(all)}</td></tr><tr><td>Call rate (calls ÷ outreach)</td><td>${crate(w)}</td><td>${crate(m)}</td><td>${crate(all)}</td></tr></table>`;
  const cnt = s => S.prospects.filter(p => reached(p, s)).length;
  h += `<h2>Funnel (all time)</h2><table><tr><th>Added</th><th>Replied</th><th>Call booked</th><th>Proposal</th><th>Won</th><th>Lost</th></tr><tr><td>${S.prospects.length}</td><td>${cnt('Replied')}</td><td>${cnt('Call booked')}</td><td>${cnt('Proposal sent')}</td><td>${cnt('Won')}</td><td>${S.prospects.filter(p => p.stage === 'Lost').length}</td></tr></table>`;
  if (st.outreach >= 40 && !(all.call || cnt('Call booked'))) h += `<p class="warn">40+ touches and no calls: per the playbook, change the message once, then stop. If calls aren’t happening by day 30, the message or segment is wrong, not the volume.</p>`;
  return h;
}

function periodKey(per) {
  const t = today(), m = mondayOf(t);
  if (per === 'week') return m;
  if (per === 'fortnight') return 'f' + Math.floor(dnum(m) / 14);
  if (per === 'month') return t.slice(0, 7);
  return t.slice(0, 4) + '-Q' + (Math.floor((+t.slice(5, 7) - 1) / 3) + 1);
}
function vBook() {
  const pb = S.settings.pb, P = PB[pb], t = today(), lm = startOf(pb);
  let h = `<p class="sub">${esc(P.name)} · ${esc(P.tag)}. Use the logo buttons in the sidebar to view the other playbook.</p>`;
  h += `<h2>Weekly rhythm</h2><table>${[1, 2, 3, 4, 5].map(i => `<tr class="${dow(t) === i ? 'now' : ''}"><td style="white-space:nowrap"><b>${['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i]}</b></td><td>${esc(P.focus[i])}</td></tr>`).join('')}</table><p class="sub">Urgent follow-ups and active opportunities override the day’s theme.</p>`;
  h += `<h2>Rules that never change</h2><div class="card"><ul style="margin:0;padding-left:18px">${P.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`;
  if (P.decision.length) h += `<h2>Decision rules</h2><div class="card"><ul style="margin:0;padding-left:18px">${P.decision.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`;
  h += `<h2>Recurring tasks <small>tick when done for the period</small></h2>`;
  const lab = { week: 'This week', fortnight: 'This fortnight', month: 'This month', quarter: 'This quarter' };
  ['week', 'fortnight', 'month', 'quarter'].forEach(per => {
    const items = P.recurring.filter(r => r[1] === per); if (!items.length) return;
    h += `<div class="card"><b>${lab[per]}</b>` + items.map(r => { const k = ck(pb, r[0]) + ':' + periodKey(per); return `<label class="chk ${S.rec[k] ? 'done' : ''}" style="margin-top:8px"><input type="checkbox" data-act="rec" data-k="${k}" ${S.rec[k] ? 'checked' : ''}><span class="t"><span class="tx">${esc(r[2])}</span></span></label>`; }).join('') + `</div>`;
  });
  h += `<h2>First 30 days</h2><p class="sub">Week 1 starts on ${fmt(lm)}. <button class="b" data-act="tab" data-k="roadmap">Change the start date on Roadmap</button></p>`;
  const wkNow = Math.floor((dnum(t) - dnum(lm)) / 7) + 1;
  P.launch.forEach(([g, items]) => {
    const m = /^Week (\d)/.exec(g), cur = m && +m[1] === wkNow;
    h += `<div class="card ${cur ? 'hero' : ''}"><b>${esc(g)}</b>${cur ? ' <span class="pill">This week</span>' : ''}` + items.map(it => { const k = ck(pb, it[0]); return `<label class="chk ${S.launch[k] ? 'done' : ''}" style="margin-top:8px"><input type="checkbox" data-act="launch" data-k="${k}" ${S.launch[k] ? 'checked' : ''}><span class="t"><span class="tx">${esc(it[1])}</span></span></label>`; }).join('') + `</div>`;
  });
  return h;
}

function vReview() {
  const pb = S.settings.pb, P = PB[pb], t = today();
  const weeks = []; for (let i = 0; i < 8; i++) weeks.push(addD(mondayOf(t), -7 * i));
  const wk = ui.revWk && weeks.includes(ui.revWk) ? ui.revWk : weeks[0], rv = (S.reviews[wk] || {})[pb] || {};
  let h = `<h2>Friday review <small>${esc(P.name)}</small></h2><div class="row" style="margin-bottom:8px"><label class="l grow" style="margin:0">Week of</label><select data-act="revwk" style="width:auto">${weeks.map(w => `<option value="${w}" ${w === wk ? 'selected' : ''}>${fmt(w)}</option>`).join('')}</select></div><p class="sub">Record only what actually happened and keep the evidence. Answer 4 or more questions to earn review XP.</p>`;
  h += P.review.map((q, i) => `<label class="l">${esc(q)}</label><textarea data-act="rev" data-i="${i}" data-wk="${wk}" style="margin-bottom:8px">${esc(rv[i])}</textarea>`).join('');
  h += `<h2>Back up and restore</h2><p class="sub">Your data is saved on the server and in this browser. You can still keep your own copy.</p><div class="row"><button class="b" data-act="export">Download backup</button><label class="b" style="cursor:pointer">Restore from file<input type="file" accept=".json,application/json" data-act="importfile" style="display:none"></label></div>`;
  h += `<h2>Start fresh</h2><p class="sub">Clear your prospects, partners, tasks, daily ticks, XP, streak and badges and begin again. Download a backup first if you might want the old data.</p>`;
  if (!ui.rs) h += `<button class="b x" data-act="rsopen">Start fresh…</button>`;
  else {
    let nm = addD(today(), 1); while (dow(nm) !== 1) nm = addD(nm, 1);
    h += `<div class="card rs"><b>Reset your data</b><label class="chk" style="margin-top:8px"><input type="checkbox" data-act="rskeep" ${ui.rsKeep ? 'checked' : ''}><span class="t"><span class="tx">Keep my edited scripts, content idea progress and my own ideas</span></span></label><label class="chk"><input type="checkbox" data-act="rsgoals" ${ui.rsGoals ? 'checked' : ''}><span class="t"><span class="tx">Keep my custom goals</span></span></label><label class="l" for="rs_date" style="margin-top:8px">Day 1 of the new 90-day plan (both playbooks)</label><input id="rs_date" type="date" value="${nm}" style="max-width:200px"><label class="l" for="rs_ok" style="margin-top:8px">Type RESET to confirm</label><input id="rs_ok" autocomplete="off" style="max-width:200px" placeholder="RESET"><div class="row" style="margin-top:10px"><button class="b" data-act="export">Download backup first</button><button class="b p" data-act="doreset">Reset and start fresh</button><button class="b" data-act="rsclose">Cancel</button></div></div>`;
  }
  return h;
}


/* ---------- shell ---------- */
const ICON = {
  find: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>',
  dash: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>',
  today: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 12l3 3 5-6"/>',
  pipe: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
  challenge: '<path d="M4 4h16v16H4z"/><path d="M8 16V10M12 16V8M16 16v-4"/>',
  batch: '<rect x="4" y="3" width="16" height="4" rx="1.5"/><rect x="4" y="10" width="16" height="4" rx="1.5"/><rect x="4" y="17" width="16" height="4" rx="1.5"/>',
  partners: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M17 4.5a3.5 3.5 0 010 7M19 14.5c2 .8 3 2.5 3 5.5"/>',
  content: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  scripts: '<path d="M21 12a8 8 0 01-11.5 7.2L3 21l1.8-5.5A8 8 0 1121 12z"/>',
  lib: '<path d="M4 4.5A2.5 2.5 0 016.5 2H20v17H6.5A2.5 2.5 0 004 21.5z"/><path d="M4 21.5A2.5 2.5 0 006.5 19H20"/>',
  progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  review: '<path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  roadmap: '<path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const NAVL = [['Lite', [['dash', 'Dashboard'], ['today', 'Today'], ['batch', 'Batch'], ['pipe', 'Pipeline'], ['partners', 'Network']]], ['Create', [['find', 'Find prospects'], ['content', 'Content'], ['challenge', 'LinkedIn Challenge'], ['scripts', 'Scripts']]]];
const NAV = [['Run', [['dash', 'Dashboard'], ['today', 'Today'], ['batch', 'Batch'], ['pipe', 'Pipeline'], ['find', 'Find prospects'], ['partners', 'Network']]], ['Create', [['content', 'Content'], ['challenge', 'LinkedIn Challenge'], ['scripts', 'Scripts']]], ['Learn', [['roadmap', 'Roadmap'], ['lib', 'Playbooks'], ['progress', 'Progress'], ['review', 'Review']]]];
const TITLES = { challenge: 'LinkedIn Challenge', dash: 'Dashboard', today: 'Today', batch: 'Batch', pipe: 'Pipeline', partners: 'Network', find: 'Find prospects', content: 'Content', scripts: 'Scripts', roadmap: 'Roadmap', lib: 'Playbooks', progress: 'Progress', review: 'Review' };

function renderHeader() {
  const st = stats(), pb = S.settings.pb;
  document.documentElement.dataset.pb = pb;
  $('#pbsw').innerHTML = PBS.map(k => `<button class="pbb ${pb === k ? 'on' : ''}" data-act="pb" data-k="${k}" aria-pressed="${pb === k}" title="Work in ${esc(PB[k].name)}"><img src="img/${k}.png" alt="${esc(PB[k].name)}"></button>`).join('');
  $('#xpbox').innerHTML = `<div class="l"><span>Level ${st.lv} · ${st.L.name}</span><span>${st.xp} XP</span></div>${bar(st.xp - st.L.cur, st.L.next - st.L.cur)}<div class="l"><span>🔥 ${st.streak}-day streak</span><span>${st.L.next - st.xp} to go</span></div>`;
  document.body.classList.toggle('lite', lite());
  $('#nav').innerHTML = (lite() ? NAVL : NAV).map(([g, items]) => `<div class="ng">${g}</div>` + items.map(([k, l]) => `<button class="ni ${ui.tab === k ? 'on' : ''}" data-act="tab" data-k="${k}">${ic(k)}<span>${l}</span></button>`).join('')).join('');
  $('#bottom').innerHTML = (lite() ? [['dash', 'Home'], ['today', 'Today'], ['pipe', 'Pipeline'], ['content', 'Content']] : [['dash', 'Home'], ['today', 'Today'], ['pipe', 'Pipeline'], ['content', 'Content']]).map(([k, l]) => `<button class="bi ${ui.tab === k ? 'on' : ''}" data-act="tab" data-k="${k}">${ic(k)}<span>${l}</span></button>`).join('') + `<button class="bi" data-act="menu">${ic('menu')}<span>More</span></button>`;
  $('#page').textContent = lite() && ui.tab === 'today' ? '✈ Lite Today' : lite() && ui.tab === 'dash' ? '✈ Lite Dashboard' : (TITLES[ui.tab] || '');
  $('#modesw').innerHTML = [['full', 'Full'], ['lite', '✈ Lite']].map(([k, l]) => `<button class="${(lite() ? 'lite' : 'full') === k ? 'on' : ''}" data-act="mode" data-k="${k}" aria-pressed="${(lite() ? 'lite' : 'full') === k}">${l}</button>`).join('');
  let th = 'auto'; try { th = localStorage.getItem('infinity_theme') || 'auto'; } catch (e) {}
  $('#themesw').innerHTML = [['light', 'Light'], ['auto', 'Auto'], ['dark', 'Dark']].map(([k, l]) => `<button class="${th === k ? 'on' : ''}" data-act="theme" data-k="${k}" aria-pressed="${th === k}">${l}</button>`).join('');
  $('#side').classList.toggle('open', ui.menu); $('#scrim').hidden = !ui.menu;
}

/* ---------- text + search ---------- */
const STOP = new Set('the a an of to do i is it in on for and or my me what how who when which should need this that with at be are can you your'.split(' '));
const tokens = q => q.toLowerCase().replace(/[^a-z0-9$%.\- ]/g, ' ').split(/\s+/).filter(w => w && (w.length > 1) && !STOP.has(w));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function hl(text, terms) {
  let h = esc(text);
  if (terms && terms.length) { const re = new RegExp('(' + terms.map(reEsc).join('|') + ')', 'gi'); h = h.replace(re, '<mark>$1</mark>'); }
  return h.replace(/\[(Verified|Assumption|Hypothesis)\]/g, (m, w) => `<span class="tg tg-${w[0].toLowerCase()}">${w}</span>`);
}
function snippet(text, terms, n) {
  const low = text.toLowerCase(); let at = -1;
  for (const t of terms) { const i = low.indexOf(t); if (i >= 0 && (at < 0 || i < at)) at = i; }
  const a = Math.max(0, (at < 0 ? 0 : at) - 50), b = Math.min(text.length, a + (n || 170));
  return (a > 0 ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : '');
}
const blockText = b => b.t === 'table' ? b.head.join(' ') + ' ' + b.rows.map(r => r.join(' ')).join(' ') : b.x;
let IDX = null;
function buildIdx() {
  IDX = [];
  PBS.forEach(pb => (C.lib[pb] || []).forEach(sec => sec.blocks.forEach((b, bi) => { const text = blockText(b); IDX.push({ kind: 'lib', pb, sec: sec.n, bi, title: sec.title, text, low: (sec.title + ' ' + text).toLowerCase(), isH: b.t === 'h' }); })));
}
const mergeScript = s => Object.assign({}, s, S.scriptEdits[s.id] || {}, { edited: !!S.scriptEdits[s.id], builtin: true });
const allScripts = () => C.scripts.map(mergeScript).concat(S.scripts.map(s => Object.assign({ group: 'My scripts' }, s, { builtin: false })));
const mergeIdea = (i, b) => { const st = S.ideaState[i.id] || {}; return Object.assign({}, i, { title: st.title || i.title, body: st.body !== undefined ? st.body : i.body, status: st.status || 'Idea', builtin: b, edited: !!(st.title || st.body !== undefined) }); };
const allIdeas = () => C.ideas.map(i => mergeIdea(i, true)).concat(S.ideasUser.map(i => mergeIdea(i, false)));

function search(q, limit) {
  const terms = tokens(q); if (!terms.length) return { terms, res: [] };
  if (!IDX) buildIdx();
  const cand = [];
  IDX.forEach(it => cand.push({ kind: 'lib', pb: it.pb, sec: it.sec, bi: it.bi, title: PB[it.pb].name + ' · ' + it.sec + '. ' + it.title, text: it.text, low: it.low, w: it.isH ? 2 : 1 }));
  allScripts().forEach(s => cand.push({ kind: 'script', id: s.id, pb: s.pb, title: s.title, text: s.body, low: (s.title + ' ' + s.body + ' ' + s.group).toLowerCase(), w: 2 }));
  allIdeas().forEach(i => cand.push({ kind: 'idea', id: i.id, pb: i.pb, title: i.title, text: i.body || (i.audience || ''), low: (i.title + ' ' + i.body + ' ' + (i.audience || '') + ' ' + i.kind).toLowerCase(), w: 2 }));
  G.gloss.forEach(g => cand.push({ kind: 'term', id: g.k, pb: '', title: g.term, text: g.def, low: (g.term + ' ' + (g.aka || []).join(' ') + ' ' + g.def).toLowerCase(), w: 3 }));
  S.prospects.forEach(p => cand.push({ kind: 'prospect', id: p.id, pb: p.pb, title: p.name + (p.biz ? ' · ' + p.biz : ''), text: [p.stage, p.src, p.sig, p.note].join(' · '), low: [p.name, p.biz, p.src, p.sig, p.note, p.stage, p.email, p.phone].join(' ').toLowerCase(), w: 2 }));
  S.tasks.filter(t => !t.done).forEach(t => cand.push({ kind: 'task', id: t.id, title: t.text, text: 'Task due ' + fmt(t.due), low: t.text.toLowerCase(), w: 2 }));
  S.partners.forEach(p => cand.push({ kind: 'partner', id: p.id, title: p.name, text: p.type + ' · ' + p.next, low: (p.name + ' ' + p.type + ' ' + p.next).toLowerCase(), w: 2 }));
  const score = (c, all) => { let s = 0, hit = 0; terms.forEach(t => { const i = c.low.indexOf(t); if (i >= 0) { hit++; s += c.w + (c.title.toLowerCase().includes(t) ? 3 : 0) + Math.min(3, c.low.split(t).length - 1) * .3; } }); return all ? (hit === terms.length ? s : 0) : (hit >= Math.ceil(terms.length / 2) ? s * hit / terms.length : 0); };
  let res = cand.map(c => [score(c, true), c]).filter(x => x[0] > 0);
  if (!res.length) res = cand.map(c => [score(c, false), c]).filter(x => x[0] > 0);
  res.sort((a, b) => b[0] - a[0]);
  const perSec = {}, out = [];
  for (const [, c] of res) { if (c.kind === 'lib') { const k = c.pb + c.sec; perSec[k] = (perSec[k] || 0) + 1; if (perSec[k] > 2) continue; } out.push(c); if (out.length >= (limit || 30)) break; }
  return { terms, res: out };
}
const KIND = { term: 'Definition', lib: 'Playbook', script: 'Script', idea: 'Content', prospect: 'Prospect', task: 'Task', partner: 'Network', ask: 'Ask' };

/* ---------- briefing and answers ---------- */
const startOf = pb => (S.settings.start || {})[pb || S.settings.pb] || '2026-11-02';
function planInfo(pb, date) {
  const n = dnum(date) - dnum(startOf(pb)) + 1;
  if (n < 1) return { n, prep: true, after: false, week: 0, phase: 0, dc: 0, toStart: 1 - n, label: 'Prep · Day 1 is ' + fmt(startOf(pb)) };
  if (n > 90) return { n, prep: false, after: true, week: 13, phase: 4, dc: n, label: 'Day ' + n + ' · after the 90-day plan' };
  const phase = n <= 30 ? 1 : n <= 60 ? 2 : 3, week = Math.floor((n - 1) / 7) + 1;
  return { n, prep: false, after: false, week, phase, dc: n, label: 'Day ' + n + ' of 90 · Week ' + week + ' · Phase ' + phase };
}
const weekNow = () => planInfo(S.settings.pb, today()).week;
const outreachOf = o => (o.req || 0) + (o.email || 0) + (o.sent || 0);
const ACTIVE = ['Replied', 'Call booked', 'Call done', 'Audit delivered', 'Proposal sent'];
const DAILY = { optimai: [['req', 5, 'LinkedIn requests'], ['email', 3, 'emails (max)']], nudge: [['sent', 5, 'personalised messages']] };
function weekIdeas(pb) { const w = Math.max(1, weekNow()); return allIdeas().filter(i => i.pb === pb && i.kind === 'post' && i.week === w); }
function briefing() {
  const t = today(), pb = S.settings.pb, P = PB[pb], d = day(t), steps = [];
  const act = S.prospects.filter(p => p.pb === pb && ACTIVE.includes(p.stage));
  if (act.length) steps.push({ n: 'Active deals and inbound', x: act.slice(0, 4).map(p => `${p.name} (${p.stage})`).join(', ') + (act.length > 4 ? ` and ${act.length - 4} more` : ''), go: 'pipe', m: 0 });
  const due = dueList();
  if (due.length) steps.push({ n: `${due.length} follow-up${due.length > 1 ? 's' : ''} due`, x: due.slice(0, 4).map(p => p.name).join(', ') + (due.length > 4 ? '…' : ''), go: 'today', m: 10 });
  const tasks = todaysTasks().filter(x => !x.done);
  if (tasks.length) steps.push({ n: `${tasks.length} open task${tasks.length > 1 ? 's' : ''}`, x: tasks.slice(0, 3).map(x => x.text).join('; ') + (tasks.length > 3 ? '…' : ''), go: 'today', m: 0 });
  PREP.filter(c => !xOn(t, c[0])).forEach(c => steps.push({ n: BLK.prep[0] + ': ' + c[1], x: c[0] === 'load' ? loadDesc() : c[3], go: 'today', m: c[2], core: true }));
  P.core.filter(c => !d.c[ck(pb, c[0])]).forEach(c => steps.push({ n: c[1], x: c[3], go: 'today', m: c[2], core: true }));
  if (!isWeekend(t) && !xOn(t, 'li')) { const li = liToday(t); if (li) steps.push({ n: BLK.li[0] + ': ' + (li.kind === 'day' ? 'Day ' + li.n + ', ' + LICH.days[li.n - 1].t : li.t), x: '20 minute task plus a 10 minute booster.', go: 'today', m: 30, core: true }); }
  WRAP.filter(c => !xOn(t, c[0])).forEach(c => steps.push({ n: BLK.wrap[0] + ': ' + c[1], x: c[3], go: 'today', m: c[2], core: true }));
  const posts = weekIdeas(pb).filter(i => i.status !== 'Published');
  if (posts.length && !isWeekend(t)) steps.push({ n: 'Content this week', x: posts.slice(0, 2).map(i => i.title).join('; '), go: 'content', m: 0 });
  const mins = steps.filter(s => s.core).reduce((a, s) => a + s.m, 0);
  return { steps, mins, focus: P.focus[dow(t)], done: P.core.every(c => d.c[ck(pb, c[0])]) && PREP.every(c => xOn(t, c[0])) && WRAP.every(c => xOn(t, c[0])) };
}
function briefHTML(b, short) {
  if (!b.steps.length) return '<p class="sub">Nothing outstanding. Every block is done and there are no follow-ups or tasks open. Use spare time on content or partners.</p>';
  return `<ol class="steps">${b.steps.slice(0, short ? 5 : 20).map(s => `<li><div><b>${esc(s.n)}</b>${s.m ? `<span class="mins">${s.m} min</span>` : ''}<span class="d">${esc(short ? s.x.slice(0, 110) + (s.x.length > 110 ? '…' : '') : s.x)}</span></div><button class="b" data-act="tab" data-k="${s.go}">Open</button></li>`).join('')}</ol>`;
}
function answer(q) {
  const ql = q.toLowerCase(), pb = S.settings.pb, P = PB[pb], t = today();
  const link = (kind, label, attrs) => `<button class="b" data-act="${kind}" ${attrs || ''}>${esc(label)}</button>`;
  let h = '', title = '';
  const dm = /\b(what is|what's|what are|define|meaning of)\b/.test(ql) && !/\b(my|due|today|this week)\b/.test(ql) ? G.gloss.find(g => [g.term.toLowerCase()].concat((g.aka || []).map(x => x.toLowerCase())).some(n => /^\w/.test(n) && new RegExp('\\b' + reEsc(n) + '\\b').test(ql))) : null;
  if (dm) {
    title = dm.term; h = `<p>${esc(dm.def)}</p>${dm.app ? `<p class="d">In the app: ${esc(dm.app)}</p>` : ''}<div class="chips">${dm.links.map(planBtn).join('')}</div><p style="margin-top:8px"><button class="b" data-act="termgloss">All terms</button></p>`;
  } else if (/\b(today|do now|priorit|my day|to do)\b|what.*(need|should).*(do|work)/.test(ql) && !/\b(post|script|write|say|reply)\b/.test(ql)) {
    if (lite()) { title = 'Your Lite day'; h = liteSummary(pb, t); } else {
    const b = briefing(); title = 'Your day, in playbook order';
    h = `<p class="sub">${esc(P.name)} · ${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}. ${esc(b.focus)}</p>` + briefHTML(b) + (b.mins ? `<p class="d">About ${b.mins} minutes of core work left.</p>` : '<p class="d">Core 60 is complete.</p>') + `<p class="d">Order follows the playbook: active deals and inbound, due follow-ups, then new outreach, partners and content.</p>`;
    }
  } else if (/follow/.test(ql)) {
    const due = dueList(), up = S.prospects.filter(p => p.next > t && !['Won', 'Lost'].includes(p.stage)).sort((a, b) => a.next < b.next ? -1 : 1).slice(0, 5); title = 'Follow-ups';
    h = (due.length ? due.map(p => `<div class="row sm"><b class="grow">${esc(p.name)} <span class="d" style="display:inline">${esc(p.biz)} · touch ${p.touches} of ${PB[p.pb].max}</span></b><button class="b p" data-act="touch" data-id="${p.id}">Log touch</button></div>`).join('') : '<p class="sub">Nothing due today.</p>') + (up.length ? `<h4>Coming up</h4>` + up.map(p => `<div class="d">${fmt(p.next)} · ${esc(p.name)} (${esc(p.biz)})</div>`).join('') : '');
  } else if (/week|target|track|progress|how am i|kpi|score/.test(ql)) {
    title = 'This week against targets'; h = weekTargets(pb);
  } else if (/post|content|write|publish|article|newsletter|linkedin post/.test(ql) && !/script/.test(ql)) {
    const ideas = allIdeas().filter(i => i.pb === pb && i.status !== 'Published' && (i.week === Math.max(1, weekNow()) || i.week === 0)).slice(0, 6); title = 'Content to work on';
    h = ideas.length ? ideas.map(i => `<div class="row sm"><div class="grow"><b>${esc(i.title)}</b><span class="d">${esc(KL[i.kind] || i.kind)}${i.week ? ' · week ' + i.week : ''} · ${esc(i.status)}</span></div><button class="b" data-act="openidea" data-id="${i.id}">Open</button></div>`).join('') : '<p class="sub">No ideas queued for this week. Add one on the Content page.</p>';
  } else {
    const r = search(q, 6); title = r.res.length ? `Best matches for “${q}”` : 'Nothing found';
    h = r.res.length ? r.res.map((c, i) => `<div class="row sm"><div class="grow"><b>${esc(c.title)}</b><span class="d">${esc(KIND[c.kind])} · ${esc(snippet(c.text, r.terms, 120))}</span></div><button class="b" data-act="gosearch" data-q="${esc(q)}" data-i="${i}">Open</button></div>`).join('') : '<p class="sub">Try different words, or search the full playbooks from the Playbooks page.</p>';
  }
  return `<div class="card ans"><div class="row"><b class="grow">${esc(title)}</b><button class="b x" data-act="clearask" aria-label="Close answer">✕</button></div>${h}<p class="d" style="margin-top:8px">Answered from your Prospect CRM and playbooks. No AI model is called.</p></div>`;
}

/* ---------- dashboard ---------- */
function barsSVG(vals, labels) {
  const mx = Math.max(5, ...vals), w = 300, h = 90, bw = w / vals.length;
  return `<svg viewBox="0 0 ${w} ${h + 16}" class="chart" role="img" aria-label="Outreach per day, last ${vals.length} days">` + vals.map((v, i) => { const bh = Math.round(v / mx * h); return `<rect x="${i * bw + 3}" y="${h - bh}" width="${bw - 6}" height="${Math.max(bh, 2)}" rx="3" class="${i === vals.length - 1 ? 'cur' : ''}"><title>${labels[i]}: ${v}</title></rect><text x="${i * bw + bw / 2}" y="${h + 12}" text-anchor="middle">${labels[i].slice(0, 1)}</text>`; }).join('') + `</svg>`;
}
function bothHTML(t) {
  const open = todaysTasks().filter(x => !x.done), tag = x => (x.core ? x.core.split(':')[0] : '');
  const card = k => {
    const P = PB[k], pi = planInfo(k, t), d = S.days[t] || { c: {}, n: {} }, mins = coreMins(t, k), pct = Math.round(mins / 60 * 100), done = coreDone(t, k);
    const mine = open.filter(x => tag(x) === k), n = outreachOf(d.n || {}), nx = P.core.find(c => !d.c[ck(k, c[0])]);
    return `<div class="card bp ${S.settings.pb === k ? 'cur' : ''}"><div class="bph"><img class="pbl" src="img/${k}.png" alt="${esc(P.name)}"><div class="grow"><b>${esc(P.name)}</b><span class="d">${esc(pi.label)}</span></div><div class="ring sm" style="--p:${pct}"><span>${pct}%</span></div></div><p class="d bpf">${esc(P.focus[dow(t)])}</p>` + P.core.map(c => `<label class="chk bpr ${d.c[ck(k, c[0])] ? 'done' : ''}"><input type="checkbox" data-act="chk" data-pb="${k}" data-date="${t}" data-k="${c[0]}" ${d.c[ck(k, c[0])] ? 'checked' : ''}><span class="t"><span class="tx">${c[1]}</span><span class="mins">${c[2]} min</span></span></label>`).join('') + (mine.length ? `<div class="bpt"><span class="d">Carried-over tasks</span>${mine.map(x => `<label class="chk bpr"><input type="checkbox" data-act="tt" data-id="${x.id}"><span class="t"><span class="tx">${esc(x.text)}</span></span></label>`).join('')}</div>` : '') + (nx ? `<div class="d" style="margin-top:8px">Next: ${esc(nx[1])}</div>` + liteLinks(k, nx[0], true) : '') + `<div class="row bpf2"><span class="chip">${done ? '✅ Core done' : mins + ' of 60 min'}</span><span class="chip">${n} outreach today</span><span class="grow"></span><button class="b p" data-act="openpb" data-pb="${k}">Open ${esc(P.name.split(' ')[0])} today</button></div></div>`;
  };
  const gen = open.filter(x => !PB[tag(x)]);
  return `<h2>Today across both playbooks <small>${open.length} open task${open.length === 1 ? '' : 's'}</small></h2><div class="cols">${card('optimai')}${card('nudge')}</div>` + (gen.length ? `<div class="card"><b>Other tasks</b>${gen.map(x => `<label class="chk bpr"><input type="checkbox" data-act="tt" data-id="${x.id}"><span class="t"><span class="tx">${esc(x.text)}</span>${x.due < t ? `<span class="tag">Carried over from ${fmt(x.due)}</span>` : ''}</span></label>`).join('')}</div>` : '');
}
function barsStack(a, b, labs) {
  const n = a.length, mx = Math.max(5, ...a.map((v, i) => v + b[i])), w = 300, h = 90, bw = w / n;
  return `<svg viewBox="0 0 ${w} ${h + 16}" class="chart" role="img" aria-label="Outreach per day by playbook, last ${n} days">` + a.map((v, i) => {
    const ha = Math.round(v / mx * h), hb = Math.round(b[i] / mx * h), x = i * bw + 3, bwid = bw - 6;
    return (ha + hb === 0 ? `<rect x="${x}" y="${h - 2}" width="${bwid}" height="2" rx="1" fill="var(--line)"/>` : `<rect x="${x}" y="${h - ha}" width="${bwid}" height="${ha}" fill="var(--a1)"/><rect x="${x}" y="${h - ha - hb}" width="${bwid}" height="${hb}" fill="var(--a3)"/>`) + (i % 2 === 0 || i === n - 1 ? `<text x="${x + bwid / 2}" y="${h + 12}" font-size="8" text-anchor="middle" fill="currentColor" opacity=".6">${labs[i]}</text>` : '');
  }).join('') + `</svg><div class="legend"><span><i class="lg pb-optimai"></i>OptimAI</span><span><i class="lg pb-nudge"></i>Nudge</span></div>`;
}
const splitLine = f => PBS.map(k => `${pbChip(k)} <b>${f(k)}</b>`).join(' ');
function planNotices() {
  const t = today();
  return PBS.map(k => {
    const pi = planInfo(k, t), P = PB[k];
    if (pi.after) return `<div class="notice">${pbChip(k)} Past day 90. Open the Roadmap to run your quarter review and start the next cycle. <button class="b p" data-act="openpbroad" data-pb="${k}">Open Roadmap</button></div>`;
    if (!pi.prep && pi.n >= 84) return `<div class="notice">${pbChip(k)} ${90 - pi.n === 0 ? 'Today is day 90.' : (90 - pi.n) + ' day' + (90 - pi.n === 1 ? '' : 's') + ' until day 90.'} See what comes next on the <button class="term" data-act="openpbroad" data-pb="${k}">Roadmap</button>.</div>`;
    if (pi.prep) return `<div class="notice">${pbChip(k)} Prep week: Day 1 is ${fmt(startOf(k), { weekday: 'long', day: 'numeric', month: 'long' })}. Change it on the <button class="term" data-act="openpbroad" data-pb="${k}">Roadmap</button> page.</div>`;
    return '';
  }).join('');
}
function vDash() {
  if (lite()) return vLiteDash();
  const t = today(), st = stats(), mon = mondayOf(t), sun = addD(mon, 6);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const wkPb = k => sumRangePb(mon, sun, k), wk = sumRange(mon, sun);
  const tgt = PBS.reduce((a, k) => a + PB[k].targets.reduce((x, y) => x + (['req', 'email', 'sent'].includes(y[0]) ? y[1] : 0), 0), 0);
  const openN = k => S.prospects.filter(p => p.pb === k && !['Won', 'Lost'].includes(p.stage)).length;
  const tile = (l, v, sub, go) => `<button class="tile" data-act="tab" data-k="${go}"><span class="d">${l}</span><span class="big">${v}</span><span class="tsplit">${sub}</span></button>`;
  let h = `<div class="dhead"><div><h1>${greet}</h1><p class="sub" style="margin:0">${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="chips" style="margin-top:6px">${PBS.map(k => `<span class="chip">${pbChip(k)} ${esc(planInfo(k, t).label)}</span>`).join('')}</div></div></div>`;
  h += planNotices();
  h += `<div class="card askbox"><label class="l" for="ask_q">Ask your playbooks and Prospect CRM</label><div class="row"><input id="ask_q" class="grow" value="${esc(ui.ask)}" placeholder="What do I need to do today?" autocomplete="off"><button class="b p" data-act="ask">Ask</button></div><div class="chips">${['What do I need to do today?', 'Who do I follow up?', 'How am I tracking this week?', 'What should I post?', 'What is a Prospect CRM?'].map(x => `<button class="chip" data-act="askchip" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`;
  if (ui.ask) h += answer(ui.ask);
  h += dayPlanHTML(t);
  h += batchCard(t);
  h += bothHTML(t);
  h += `<h2>This week <small>by playbook</small></h2><div class="tiles">` +
    tile('Outreach', `${outreachOf(wk)}<small>/${tgt}</small>`, splitLine(k => outreachOf(wkPb(k))), 'progress') +
    tile('Replies', wk.reply || 0, splitLine(k => wkPb(k).reply || 0), 'pipe') +
    tile('Calls booked', wk.call || 0, splitLine(k => wkPb(k).call || 0), 'pipe') +
    tile('Proposals', PBS.reduce((a, k) => a + metricValPb('proposal', 'week', k), 0), splitLine(k => metricValPb('proposal', 'week', k)), 'pipe') +
    tile('Open pipeline', PBS.reduce((a, k) => a + openN(k), 0), splitLine(openN), 'pipe') +
    tile('Streak', `${st.streak}<small> days</small>`, `<span class="d">best ${st.best} · ${st.won} won</span>`, 'progress') + `</div>`;

  const goalRow = g => { const v = metricVal(g.metric, g.period), ok = v >= g.target; return `<div class="trow"><span>${ok ? '✅ ' : ''}${esc(g.title)}</span><span>${v} / ${g.target}</span></div>${bar(v, g.target, ok)}`; };
  const wg = S.goals.filter(g => g.period === 'week'), og = S.goals.filter(g => g.period !== 'week');
  h += `<h2>Weekly goals</h2><div class="cols">` + PBS.map(k => `<div class="card"><div class="row"><b class="grow">${pbChip(k)} ${esc(PB[k].name)}</b><button class="b" data-act="tab" data-k="progress">Edit goals</button></div>${PB[k].targets.map(([m, tg]) => { const v = metricValPb(m, 'week', k); return `<div class="trow"><span>${METRICS[m]}</span><span>${v} / ${tg}</span></div>${bar(v, tg, v >= tg)}`; }).join('')}</div>`).join('') + `</div>`;
  if (wg.length || og.length) h += `<div class="card"><b>Your own goals <span class="d" style="display:inline">· both playbooks</span></b>${wg.map(goalRow).join('')}${og.length ? `<h4>Longer-term</h4>${og.map(goalRow).join('')}` : ''}</div>`;
  h += `<p class="d" style="margin:-4px 0 10px">Targets are each playbook’s hypotheses, to be replaced with your own data.</p>`;

  const dayStatus = (dt, k) => { const m = coreMins(dt, k), done = coreDone(dt, k); if (!done && S.lite.days[dt] && (liteDone(dt) || m === 0)) return [liteDone(dt) ? 'Lite done' : 'Lite day', liteDone(dt) ? 'ok' : 'warn']; if (done) return ['Core done', 'ok']; if (dt === t) return [m ? m + ' of 60 min' : 'Today', 'warn']; if (dt < t) return m ? [m + ' of 60 min', 'warn'] : ['Missed', 'bad']; return ['Upcoming', '']; };
  h += `<div class="card"><div class="row"><b class="grow">This week at a glance <span class="d" style="display:inline">· ${fmt(mon)} to ${fmt(sun)}</span></b></div><p class="d" style="margin:2px 0 6px">Each playbook has its own focus each day. Tap a line to open that day.</p>` + [0, 1, 2, 3, 4].map(i => { const dt = addD(mon, i); return `<div class="wday ${dt === t ? 'now' : ''}"><span class="wd"><b>${fmt(dt, { weekday: 'short' })}</b><span class="d">${fmt(dt, { day: 'numeric', month: 'short' })}</span></span><div class="wlines">${PBS.map(k => { const [lab, cls] = dayStatus(dt, k); return `<button class="wline" data-act="gotoday" data-date="${dt}" data-pb="${k}">${pbChip(k)}<span class="wf">${esc(PB[k].focus[i + 1])}</span><span class="pill ${cls}">${lab}</span></button>`; }).join('')}</div></div>`; }).join('') + `<p class="d" style="margin:8px 0 0">Weekend: optional Prospect CRM tidy only.</p></div>`;

  const a = [], b = [], labs = []; for (let i = 13; i >= 0; i--) { const dt = addD(t, -i), np = (S.days[dt] || {}).np || {}; a.push(outreachOf(np.optimai || {})); b.push(outreachOf(np.nudge || {})); labs.push(fmt(dt, { weekday: 'short' }).slice(0, 2)); }
  const stg = STAGES.map(s => [s, PBS.map(k => S.prospects.filter(p => p.pb === k && p.stage === s).length)]), mxs = Math.max(1, ...stg.map(x => x[1][0] + x[1][1]));
  h += `<div class="cols"><div class="card"><b>Outreach, last 14 days</b>${barsStack(a, b, labs)}</div><div class="card"><b>Pipeline by stage</b>${stg.map(([s, n]) => `<div class="fn"><span>${s}</span><div class="fb"><i class="pb-optimai" style="width:${Math.round(n[0] / mxs * 100)}%"></i><i class="pb-nudge" style="width:${Math.round(n[1] / mxs * 100)}%"></i></div><span>${n[0]} · ${n[1]}</span></div>`).join('')}<div class="legend"><span><i class="lg pb-optimai"></i>OptimAI</span><span><i class="lg pb-nudge"></i>Nudge</span></div></div></div>`;

  const up = S.prospects.filter(p => p.next && p.next >= t && !['Won', 'Lost'].includes(p.stage)).sort((x, y) => x.next < y.next ? -1 : 1).slice(0, 6);
  const wkNo = Math.max(1, weekNow());
  h += `<div class="cols"><div class="card"><div class="row"><b class="grow">Content, this week</b><button class="b" data-act="tab" data-k="content">All content</button></div>${PBS.map(k => { const l = weekIdeas(k).slice(0, 2), alt = liteIdea(k, t), items = l.length ? l : (alt ? [alt] : []); return items.map(i => `<div class="row sm"><div class="grow">${pbChip(k)} ${esc(i.title)}<span class="d">${esc(KL[i.kind] || i.kind)} · ${esc(i.status)}</span></div><button class="b" data-act="openidea" data-id="${i.id}">Open</button></div>`).join('') || `<p class="sub">${pbChip(k)} Nothing planned.</p>`; }).join('')}</div>`;
  h += `<div class="card"><b>Upcoming follow-ups</b>${up.length ? up.map(p => `<div class="row sm"><div class="grow">${pbChip(p.pb)} ${esc(p.name)}<span class="d">${esc(p.biz)} · ${esc(p.stage)}</span></div><span class="pill">${p.next === t ? 'Today' : fmt(p.next)}</span></div>`).join('') : '<p class="sub">None scheduled. Log a touch on a prospect to schedule the next.</p>'}</div></div>`;
  const bd = BADGES.filter(x => S.badges[x[0]]).sort((x, y) => S.badges[x[0]] < S.badges[y[0]] ? 1 : -1).slice(0, 6);
  h += `<div class="card"><div class="row"><b class="grow">Recent badges</b><button class="b" data-act="tab" data-k="progress">All badges</button></div><div class="chips">${bd.length ? bd.map(x => `<span class="chip" title="${esc(x[3])}">${x[1]} ${x[2]}</span>`).join('') : '<span class="d">Finish your first core 60 to start earning badges.</span>'}</div></div>`;
  return h;
}

/* Lite dashboard: stripped, both playbooks */
function vLiteDash() {
  const rt = today(), mon = mondayOf(rt), st = stats(), since = S.lite.since || rt, paused = daysBetween(since, rt), tm = addD(rt, 1);
  const wk = sumRange(mon, addD(mon, 6)), wkPb = k => sumRangePb(mon, addD(mon, 6), k);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  let h = `<div class="litebar"><span>✈ <b>Lite mode</b> · ${paused > 0 ? 'plan paused ' + paused + ' day' + (paused === 1 ? '' : 's') : 'plan paused'}</span><button class="b" data-act="mode" data-k="full">Back to full mode</button></div>`;
  h += `<div class="dhead"><div><h1>${greet}</h1><p class="sub" style="margin:0">${fmt(rt, { weekday: 'long', day: 'numeric', month: 'long' })} · Lite dashboard</p></div></div>`;
  h += batchCard(rt);
  h += liMini(rt);
  h += `<h2>Lite today across both playbooks</h2><div class="cols">` + PBS.map(k => {
    const L = LITE[k], mins = liteMins(rt, k), pct = Math.round(mins / 30 * 100), done = liteCoreDone(rt, k), next = L.core.find(c => !liteTick(rt, k, c));
    return `<div class="card bp"><div class="bph"><img class="pbl" src="img/${k}.png" alt="${esc(PB[k].name)}"><div class="grow"><b>${esc(PB[k].name)}</b><span class="d">${done ? 'Lite 30 done' : mins + ' of 30 minutes'}</span></div><div class="ring sm" style="--p:${pct}"><span>${pct}%</span></div></div>` +
      L.core.map(c => { const on = liteTick(rt, k, c); return `<label class="chk bpr ${on ? 'done' : ''}"><input type="checkbox" data-act="lt" data-pb="${k}" data-id="${c[0]}" data-date="${rt}" ${on ? 'checked' : ''}><span class="t"><span class="tx">${esc(c[1])}</span><span class="mins">${c[2]} min</span></span></label>`; }).join('') +
      `<div class="row bpf2"><span class="chip">${next ? 'Next: ' + esc(next[1]) : '✅ Lite core done'}</span><span class="grow"></span><button class="b p" data-act="openpb" data-pb="${k}">Open ${esc(PB[k].name.split(' ')[0])} Lite</button></div>${next ? liteLinks(k, next[0], true) : ''}</div>`;
  }).join('') + `</div>`;
  const doneDays = [0, 1, 2, 3, 4, 5, 6].filter(i => liteDone(addD(mon, i))).length;
  h += `<h2>This week <small>by playbook</small></h2><div class="tiles">` +
    `<button class="tile" data-act="tab" data-k="today"><span class="d">Lite days done</span><span class="big">${doneDays}<small>/7</small></span><span class="tsplit"><span class="d">this week</span></span></button>` +
    `<button class="tile" data-act="tab" data-k="pipe"><span class="d">Outreach</span><span class="big">${outreachOf(wk)}</span><span class="tsplit">${splitLine(k => outreachOf(wkPb(k)))}</span></button>` +
    `<button class="tile" data-act="tab" data-k="pipe"><span class="d">Replies</span><span class="big">${wk.reply || 0}</span><span class="tsplit">${splitLine(k => wkPb(k).reply || 0)}</span></button>` +
    `<button class="tile" data-act="tab" data-k="pipe"><span class="d">Calls booked</span><span class="big">${wk.call || 0}</span><span class="tsplit">${splitLine(k => wkPb(k).call || 0)}</span></button>` +
    `<button class="tile" data-act="tab" data-k="pipe"><span class="d">Posts out</span><span class="big">${wk.post || 0}</span><span class="tsplit">${splitLine(k => wkPb(k).post || 0)}</span></button>` +
    `<button class="tile" data-act="tab" data-k="today"><span class="d">Streak</span><span class="big">${st.streak}<small> days</small></span><span class="tsplit"><span class="d">Level ${st.lv} · ${st.xp} XP</span></span></button></div>`;
  h += `<div class="card"><b>Lite week</b><div class="weekdots">` + [0, 1, 2, 3, 4, 5, 6].map(i => { const dt = addD(mon, i), dn = liteDone(dt), cur = dt === rt, fut = dt > rt; return `<button class="wdot ${dn ? 'ok' : ''} ${cur ? 'now' : ''}" data-act="gotoday" data-date="${dt}" data-lite="1"><span class="d">${fmt(dt, { weekday: 'short' })}</span><b>${dn ? '✔' : fut ? '·' : cur ? '●' : '○'}</b></button>`; }).join('') + `</div></div>`;
  const due = dueList(rt).slice(0, 5), tt = tasksFor(tm);
  h += `<div class="cols"><div class="card"><div class="row"><b class="grow">Follow-ups due today</b><span class="pill">${dueList(rt).length}</span></div>${due.length ? due.map(p => `<div class="row sm"><div class="grow">${pbChip(p.pb)} <b>${esc(p.name)}</b><span class="d">${esc(p.biz)} · ${esc(p.stage)} · touch ${p.touches} of ${PB[p.pb].max}</span></div><button class="b p" data-act="touch" data-id="${p.id}">Log touch</button></div>`).join('') : '<p class="sub">Nothing due. Connect with 5 new people to keep things moving.</p>'}</div>`;
  h += `<div class="card"><div class="row"><b class="grow">Tomorrow <span class="d" style="display:inline">· ${fmt(tm, { weekday: 'long', day: 'numeric', month: 'short' })}</span></b><button class="b" data-act="gotoday" data-date="${tm}" data-lite="1">Open tomorrow</button></div>${tt.length ? tt.map(x => `<div class="row sm"><div class="grow">${esc(x.text)}</div></div>`).join('') : '<p class="sub">No tasks yet.</p>'}<div class="row" style="margin-top:8px"><input id="t_text" class="grow" placeholder="Add a task for tomorrow…" aria-label="Task text"><input id="t_due" type="hidden" value="${tm}"><button class="b p" data-act="addtask">Add</button></div></div></div>`;
  const bd = BADGES.filter(x => S.badges[x[0]]).sort((x, y) => S.badges[x[0]] < S.badges[y[0]] ? 1 : -1).slice(0, 6);
  h += `<div class="card"><b>Recent badges</b><div class="chips">${bd.length ? bd.map(x => `<span class="chip" title="${esc(x[3])}">${x[1]} ${x[2]}</span>`).join('') : '<span class="d">Finish a Lite day to earn your first Lite badge.</span>'}</div></div>`;
  h += `<p class="d">Lite days never touch your 90-day plan. Switching back to full mode picks the plan up exactly where you left it.</p>`;
  return h;
}

/* ---------- playbooks (library) ---------- */
const DOCS = { nudge: ['Nudge Digital: 90-Day Business Development Operating System', 'Prepared 28 October 2026 · Version 1 · 36 pages'], optimai: ['OptimAI Business Development Playbook', 'Prepared 28 October 2026 · 21 pages'] };
function renderBlock(lp, sec, b, bi, terms) {
  const id = `b-${lp}-${sec.n}-${bi}`, f = ui.focus === id ? ' focus' : '';
  if (b.t === 'h') return `<h3 class="bh${f}" id="${id}">${hl(b.x, terms)}</h3>`;
  if (b.t === 'q') return `<div class="quote${f}" id="${id}"><pre>${hl(b.x, terms)}</pre><div class="row"><button class="b" data-act="copy" data-t="${esc(b.x)}">Copy</button><button class="b" data-act="savescript" data-lp="${lp}" data-s="${sec.n}" data-b="${bi}">Save as my script</button></div></div>`;
  if (b.t === 'table') return `<div class="tw${f}" id="${id}"><table class="lt"><thead><tr>${b.head.map(x => `<th>${hl(x, terms)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((x, i) => `<td${i === 0 ? ' class="c0"' : ''}>${hl(x, terms)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  return `<p class="${f}" id="${id}">${hl(b.x, terms)}</p>`;
}
function libBody() {
  const lp = ui.libPb || S.settings.pb, secs = C.lib[lp] || [], terms = tokens(ui.libQ), searching = terms.length > 0;
  const blockHit = b => { const l = blockText(b).toLowerCase(); return terms.every(t => l.includes(t)); };
  const hits = secs.map(s => searching ? s.blocks.map((b, i) => [b, i]).filter(([b]) => blockHit(b)) : []);
  const cur = ui.libSec && ui.libSec !== 'all' ? secs.find(s => String(s.n) === String(ui.libSec)) : null;
  const toc = secs.map((s, i) => `<button class="toc-i ${cur && cur.n === s.n ? 'on' : ''}" data-act="libsec" data-s="${s.n}"><span class="tn">${s.n}</span><span class="grow">${esc(s.title)}</span>${searching && hits[i].length ? `<span class="pill">${hits[i].length}</span>` : ''}</button>`).join('');
  let body = '';
  if (searching && !cur) {
    const total = hits.reduce((a, x) => a + x.length, 0);
    body = `<p class="sub">${total} match${total === 1 ? '' : 'es'} for “${esc(ui.libQ)}” in ${esc(PB[lp].name)}.</p>` + secs.map((s, i) => hits[i].length ? `<div class="card"><div class="row"><b class="grow">${s.n}. ${esc(s.title)}</b><button class="b" data-act="libsec" data-s="${s.n}">Open section</button></div>${hits[i].slice(0, 6).map(([b, bi]) => `<div class="hit"><div class="d">${hl(snippet(blockText(b), terms, 260), terms)}</div></div>`).join('')}${hits[i].length > 6 ? `<span class="d">+ ${hits[i].length - 6} more in this section</span>` : ''}</div>` : '').join('') || '<div class="card d">No matches. Try fewer or different words.</div>';
  } else if (cur) {
    const i = secs.indexOf(cur), pv = secs[i - 1], nx = secs[i + 1];
    body = `<div class="secnav row"><button class="b" data-act="libsec" data-s="all">${searching ? 'Back to results' : 'All sections'}</button><span class="grow"></span>${pv ? `<button class="b" data-act="libsec" data-s="${pv.n}">← ${pv.n}</button>` : ''}${nx ? `<button class="b" data-act="libsec" data-s="${nx.n}">${nx.n} →</button>` : ''}</div><h2 class="sech">${cur.n}. ${esc(cur.title)}</h2>` + cur.blocks.map((b, bi) => renderBlock(lp, cur, b, bi, terms)).join('') + `<div class="secnav row">${pv ? `<button class="b" data-act="libsec" data-s="${pv.n}">← ${esc(pv.title)}</button>` : ''}<span class="grow"></span>${nx ? `<button class="b" data-act="libsec" data-s="${nx.n}">${esc(nx.title)} →</button>` : ''}</div>`;
  } else {
    body = `<div class="secgrid">` + secs.map(s => { const first = (s.blocks.find(b => b.t === 'p') || { x: '' }).x; return `<button class="card seccard" data-act="libsec" data-s="${s.n}"><span class="tn">${s.n}</span><b>${esc(s.title)}</b><span class="d">${esc(first.slice(0, 120))}${first.length > 120 ? '…' : ''}</span></button>`; }).join('') + `</div>`;
  }
  return `<div class="libgrid"><aside class="toc"><label class="l tocsel" for="libsel">Section</label><select id="libsel" class="tocsel" data-act="libselect"><option value="all">All sections</option>${secs.map(s => `<option value="${s.n}" ${cur && cur.n === s.n ? 'selected' : ''}>${s.n}. ${esc(s.title)}</option>`).join('')}</select><div class="tocl">${toc}</div></aside><div class="libmain">${body}</div></div>`;
}
function vLib() {
  const lp = ui.libPb || S.settings.pb;
  let h = `<div class="seg" role="tablist"><button class="${ui.libView === 'plan' ? 'on' : ''}" data-act="libview" data-k="plan">Full plan</button><button class="${ui.libView === 'os' ? 'on' : ''}" data-act="libview" data-k="os">Operating system</button><button class="${ui.libView === 'gloss' ? 'on' : ''}" data-act="libview" data-k="gloss">Glossary</button></div>`;
  if (ui.libView === 'os') return h + vBook();
  if (ui.libView === 'gloss') return h + vGloss();
  h += `<div class="row" style="margin:12px 0"><div class="pbtabs">${PBS.map(k => `<button class="${lp === k ? 'on' : ''}" data-act="libpb" data-k="${k}"><img src="img/${k}.png" alt="${esc(PB[k].name)}"></button>`).join('')}</div><div class="grow"><b>${esc(DOCS[lp][0])}</b><span class="d">${DOCS[lp][1]}</span></div></div>`;
  h += `<div class="searchrow"><span class="si">${ic('search')}</span><input id="libq" type="search" value="${esc(ui.libQ)}" placeholder="Search this plan: pricing, Spam Act, follow-up, ICP…" autocomplete="off"></div><div id="libbody">${libBody()}</div>`;
  return h;
}

/* ---------- scripts (editable) ---------- */
const PH = /\[[^\]\n]{1,60}\]|\{[^}\n]{1,60}\}/g;
function fillText(body) { return body.replace(PH, m => (ui.fillVals[m] || '').trim() || m); }
function scriptCard(s) {
  const f = ui.focus === 'sc-' + s.id ? ' focus' : '', ed = ui.edit === 's:' + s.id;
  if (ed) return `<div class="card sc${f}" id="sc-${s.id}"><label class="l" for="se_t">Title</label><input id="se_t" value="${esc(s.title)}"><label class="l" for="se_g" style="margin-top:8px">Group</label><input id="se_g" value="${esc(s.group)}" list="sgroups"><label class="l" for="se_b" style="margin-top:8px">Message</label><textarea id="se_b" rows="8">${esc(s.body)}</textarea><div class="row" style="margin-top:8px"><button class="b p" data-act="savescriptedit" data-id="${s.id}">Save</button><button class="b" data-act="canceledit">Cancel</button>${s.builtin && s.edited ? `<button class="b x" data-act="resetscript" data-id="${s.id}">Restore playbook original</button>` : ''}</div></div>`;
  const phs = [...new Set(s.body.match(PH) || [])];
  const fill = ui.fill === s.id ? `<div class="fill"><div class="form">${phs.map(p => `<div><label class="l">${esc(p)}</label><input data-act="fillv" data-k="${esc(p)}" value="${esc(ui.fillVals[p] || '')}"></div>`).join('') || '<span class="d">No placeholders in this script.</span>'}</div><pre id="fillprev">${esc(fillText(s.body))}</pre><div class="row"><button class="b p" data-act="copyfilled" data-id="${s.id}">Copy filled</button><button class="b" data-act="closefill">Close</button></div></div>` : '';
  return `<div class="card sc${f}" id="sc-${s.id}"><div class="row"><div class="grow"><b>${esc(s.title)}</b> <span class="pill">${esc(s.group)}</span>${s.edited ? ' <span class="pill warn">Edited</span>' : ''}${s.pb ? ` <span class="pill">${esc(PB[s.pb].name)}</span>` : ''}</div><button class="b" data-act="copy" data-t="${esc(s.body)}">Copy</button><button class="b" data-act="fill" data-id="${s.id}">Personalise</button><button class="b" data-act="editscript" data-id="${s.id}">Edit</button>${s.builtin ? '' : `<button class="b x" data-act="delscript" data-id="${s.id}" aria-label="Delete">✕</button>`}</div>${s.note ? `<p class="d" style="margin:4px 0 6px">Why it works: ${esc(s.note)}</p>` : ''}<pre>${esc(s.body)}</pre>${/connection|note to/i.test(s.title) && s.group === 'LinkedIn' ? `<p class="d" style="margin:4px 0 0">${s.body.length} characters (LinkedIn allows 300 on a connection note)</p>` : ''}${fill}</div>`;
}
function scriptsList() {
  const pb = S.settings.pb, q = tokens(ui.sq);
  let l = allScripts().filter(s => (ui.spf === 'all' || !s.pb || s.pb === pb) && (!ui.sg || s.group === ui.sg) && (!q.length || q.every(t => (s.title + ' ' + s.body + ' ' + s.group).toLowerCase().includes(t))));
  return l.length ? l.map(scriptCard).join('') : '<div class="card d">No scripts match.</div>';
}
function vScripts() {
  const pb = S.settings.pb, P = PB[pb], base = allScripts().filter(s => ui.spf === 'all' || !s.pb || s.pb === pb), groups = [...new Set(base.map(s => s.group))];
  return `<p class="sub">Scripts come from the ${esc(P.name)} playbook. Edit any of them, save your own, and use Personalise to fill the [placeholders] before you copy. Edits are saved and the original can be restored.</p>
 <details class="card"><summary>How to keep messages low-pressure</summary><div class="mbody"><ol><li><b>Be specific.</b> Mention one real, true detail about them. If you can’t, don’t send it.</li><li><b>Ask one easy question.</b> Make it about their situation, not your service.</li><li><b>Give a way out.</b> “No worries if not” and “feel free to ignore this” increase replies.</li><li><b>Keep it short.</b> If it doesn’t fit on a phone screen, trim it.</li><li><b>Offer something useful.</b> A one-pager, a checklist or an honest view beats a pitch.</li><li><b>Keep price and detail for later.</b> Share them when asked, or on the call.</li><li><b>Stop politely.</b> Two or three touches, then a kind goodbye.</li></ol><p class="d">Always keep your business details and the unsubscribe line on emails, and only email where you have a recorded Spam Act basis.</p></div></details>
 <div class="form"><div><label class="l" for="sq">Search scripts</label><input id="sq" type="search" value="${esc(ui.sq)}" placeholder="follow-up, objection, partner…"></div><div><label class="l" for="spf">Show</label><select id="spf" data-act="spf"><option value="cur" ${ui.spf === 'cur' ? 'selected' : ''}>${esc(P.name)} only</option><option value="all" ${ui.spf === 'all' ? 'selected' : ''}>Both playbooks</option></select></div></div>
 <div class="chips" style="margin-bottom:10px"><button class="chip ${!ui.sg ? 'on' : ''}" data-act="sgroup" data-k="">All</button>${groups.map(g => `<button class="chip ${ui.sg === g ? 'on' : ''}" data-act="sgroup" data-k="${esc(g)}">${esc(g)}</button>`).join('')}</div>
 <datalist id="sgroups">${groups.map(g => `<option value="${esc(g)}">`).join('')}</datalist><div id="slist">${scriptsList()}</div>
 <h2>New script</h2><div class="card"><label class="l" for="s_title">Title</label><input id="s_title"><label class="l" for="s_group" style="margin-top:8px">Group</label><input id="s_group" list="sgroups" value="My scripts"><label class="l" for="s_body" style="margin-top:8px">Message</label><textarea id="s_body" rows="5" placeholder="Hi [Name], …"></textarea><button class="b p" style="margin-top:8px" data-act="addscript">Save script</button></div>`;
}

/* ---------- content ---------- */
const STATUS = ['Idea', 'Drafting', 'Scheduled', 'Published'];
const KINDS = [['', 'All'], ['ready', 'Ready to post'], ['founder', 'Me posts'], ['page', 'Page posts'], ['linkedin', 'LinkedIn articles'], ['substack', 'Substack'], ['newsletter', 'Email newsletters'], ['post', 'Posts'], ['article', 'Website articles']];
const KL = { post: 'Post', page: 'Company page post', founder: 'Me post (founder profile)', linkedin: 'LinkedIn article', substack: 'Substack article', newsletter: 'Email newsletter', article: 'Website article' };
function ideaCard(i) {
  const f = ui.focus === 'id-' + i.id ? ' focus' : '', ed = ui.edit === 'i:' + i.id;
  if (ed) return `<div class="card idea${f}" id="id-${i.id}"><label class="l" for="ie_t">Title</label><input id="ie_t" value="${esc(i.title)}"><label class="l" for="ie_b" style="margin-top:8px">Draft</label><textarea id="ie_b" rows="12">${esc(i.body)}</textarea><div class="row" style="margin-top:8px"><button class="b p" data-act="saveidea" data-id="${i.id}">Save</button><button class="b" data-act="canceledit">Cancel</button>${i.builtin && i.edited ? `<button class="b x" data-act="resetidea" data-id="${i.id}">Restore playbook original</button>` : ''}</div></div>`;
  const meta = [i.week ? 'Week ' + i.week : '', i.channel, i.audience, i.service, i.cta ? 'CTA: ' + i.cta : ''].filter(Boolean);
  return `<div class="card idea${f}" id="id-${i.id}"><div class="row"><div class="grow"><b>${esc(i.title)}</b><div class="chips" style="margin-top:4px"><span class="pill">${esc(KL[i.kind] || i.kind)}</span><span class="pill">${esc(PB[i.pb].name)}</span>${i.meta && i.meta.ready ? '<span class="pill ok">Ready to post</span>' : '<span class="pill">Outline</span>'}${i.edited ? '<span class="pill warn">Edited</span>' : ''}${meta.map(m => `<span class="chip">${esc(m)}</span>`).join('')}</div></div><select data-act="istatus" data-id="${i.id}" aria-label="Status" style="width:auto" class="st st-${i.status.toLowerCase()}">${STATUS.map(s => `<option ${s === i.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${i.body ? `<details ${ui.focus === 'id-' + i.id ? 'open' : ''}><summary>${i.meta && i.meta.ready ? 'Read the full draft' : 'Outline'}</summary><pre>${esc(i.body)}</pre></details>` : '<p class="d" style="margin:6px 0 0">No draft yet. Press Edit to write one.</p>'}<div class="row" style="margin-top:8px">${i.body ? `<button class="b" data-act="copy" data-t="${esc(i.body)}">Copy draft</button>` : ''}<button class="b" data-act="editidea" data-id="${i.id}">Edit</button>${i.builtin ? '' : `<button class="b x" data-act="delidea" data-id="${i.id}" aria-label="Delete idea">✕</button>`}</div></div>`;
}
function ideasList() {
  const pb = S.settings.pb, q = tokens(ui.iq), w = Math.max(1, weekNow());
  const l = allIdeas().filter(i => (ui.ipb === 'all' || i.pb === pb) && (!ui.ik || (ui.ik === 'ready' ? !!(i.meta && i.meta.ready) : i.kind === ui.ik)) && (!ui.is || i.status === ui.is) && (!ui.iw || i.week === w) && (!q.length || q.every(t => (i.title + ' ' + i.body + ' ' + (i.audience || '')).toLowerCase().includes(t))));
  return `<p class="d">${l.length} idea${l.length === 1 ? '' : 's'}</p>` + (l.length ? l.map(ideaCard).join('') : '<div class="card d">No ideas match these filters.</div>');
}
const allPrompts = () => (window.PROMPTS || []).concat((S.promptsUser || []).map(p => Object.assign({ user: true }, p)));
function promptCard(p) {
  const tags = p.pb === 'both' ? 'Both' : PB[p.pb].name;
  return `<div class="card prm"><div class="row"><div class="grow"><b>${esc(p.title)}</b><div class="chips" style="margin-top:4px"><span class="pill">${esc(tags)}</span>${p.use ? `<span class="chip">${esc(p.use)}</span>` : ''}${p.user ? '<span class="pill">Mine</span>' : ''}</div></div></div><pre>${esc(p.p).replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>')}</pre><div class="row" style="margin-top:8px"><button class="b p" data-act="copy" data-t="${esc(p.p)}">Copy prompt</button>${p.user ? `<button class="b x" data-act="delprompt" data-id="${p.id}">Delete</button>` : ''}</div></div>`;
}
function promptsList() {
  const pb = S.settings.pb, q = tokens(ui.pq);
  const l = allPrompts().filter(p => (ui.ppb === 'all' || p.pb === 'both' || p.pb === pb) && (!q.length || q.every(t => (p.title + ' ' + p.p + ' ' + (p.use || '')).toLowerCase().includes(t))));
  return `<p class="d">${l.length} prompt${l.length === 1 ? '' : 's'}</p>` + (l.length ? l.map(promptCard).join('') : '<div class="card d">No prompts match.</div>');
}
function promptsView() {
  const P = PB[S.settings.pb];
  return `<p class="sub" style="margin-top:12px">Copy a prompt into Claude or any AI assistant. Replace the <mark>[BRACKETS]</mark> with your details first. Always check the output, add real examples and numbers, and label anything hypothetical.</p><div class="form"><div><label class="l" for="pq">Search prompts</label><input id="pq" type="search" value="${esc(ui.pq)}" placeholder="LinkedIn, newsletter, case study…"></div><div><label class="l" for="ppb">Show</label><select id="ppb" data-act="ppb"><option value="cur" ${ui.ppb !== 'all' ? 'selected' : ''}>${esc(P.name)} and shared</option><option value="all" ${ui.ppb === 'all' ? 'selected' : ''}>Both playbooks</option></select></div></div><div id="plistp">${promptsList()}</div><h2>Save your own prompt</h2><div class="card"><div class="form"><div><label class="l" for="np_t">Title</label><input id="np_t"></div><div><label class="l" for="np_pb">For</label><select id="np_pb"><option value="both">Both</option><option value="optimai">OptimAI</option><option value="nudge">Nudge Digital</option></select></div></div><label class="l" for="np_b">Prompt</label><textarea id="np_b" rows="5"></textarea><button class="b p" style="margin-top:8px" data-act="addprompt">Save prompt</button></div>`;
}
function vContent() {
  const pb = S.settings.pb, P = PB[pb], M = C.meta[pb] || { pillars: [], cadence: [], templates: [], calendar: { head: [], rows: [] } }, w = weekNow();
  let h = `<div class="seg">${[['ideas', 'Ideas'], ['prompts', 'AI prompts'], ['calendar', 'Calendar'], ['plan', 'Pillars and templates']].filter(x => !lite() || x[0] === 'ideas' || x[0] === 'prompts').map(([k, l]) => `<button class="${ui.ctab === k ? 'on' : ''}" data-act="ctab" data-k="${k}">${l}</button>`).join('')}</div>`;
  if (ui.ctab === 'ideas') {
    h += `<p class="sub" style="margin-top:12px">${esc(M.focus || '')} <button class="term" data-act="ctab" data-k="prompts">Get AI prompts for more ideas</button></p>`;
    h += `<div class="form" style="margin-top:12px"><div><label class="l" for="iq">Search ideas</label><input id="iq" type="search" value="${esc(ui.iq)}" placeholder="tracking, CRM, hiring…"></div><div><label class="l" for="ipb">Show</label><select id="ipb" data-act="ipb"><option value="cur" ${ui.ipb === 'cur' ? 'selected' : ''}>${esc(P.name)} only</option><option value="all" ${ui.ipb === 'all' ? 'selected' : ''}>Both playbooks</option></select></div><div><label class="l" for="ist">Status</label><select id="ist" data-act="is"><option value="">All</option>${STATUS.map(s => `<option ${ui.is === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>`;
    h += `<div class="chips" style="margin-bottom:10px">${KINDS.map(([k, l]) => `<button class="chip ${ui.ik === k ? 'on' : ''}" data-act="ikind" data-k="${k}">${l}</button>`).join('')}<button class="chip ${ui.iw ? 'on' : ''}" data-act="iweek">This week (week ${Math.max(1, w)})</button></div><div id="ilist">${ideasList()}</div>`;
    h += `<h2>Add your own idea</h2><div class="card"><div class="form"><div><label class="l" for="ni_t">Title</label><input id="ni_t"></div><div><label class="l" for="ni_k">Type</label><select id="ni_k">${KINDS.slice(2).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div></div><label class="l" for="ni_b">Notes or draft</label><textarea id="ni_b" rows="4"></textarea><button class="b p" style="margin-top:8px" data-act="addidea">Add idea</button></div>`;
  } else if (ui.ctab === 'prompts') {
    h += promptsView();
  } else if (ui.ctab === 'calendar') {
    const cal = M.calendar || { head: [], rows: [] }, ideas = allIdeas().filter(i => i.pb === pb);
    h += `<p class="sub" style="margin-top:12px">${esc(P.name)} content calendar from the playbook. ${w < 1 ? 'Week 1 starts ' + fmt(startOf(pb)) + '.' : 'You are in week ' + w + '.'} Change the start date on the Roadmap page.</p>` + cal.rows.map(r => {
      const n = +r[0], here = n === w, li = ideas.filter(i => i.kind === 'post' && i.week === n);
      return `<div class="card ${here ? 'hero' : ''}"><div class="row"><b class="grow">Week ${esc(r[0])}${r[1] && cal.head[1] === 'Theme' ? ' · ' + esc(r[1]) : ''}</b>${here ? '<span class="pill">This week</span>' : ''}</div><div class="kv">${cal.head.slice(1).map((hd, k) => (hd === 'Theme' ? '' : `<div><span class="d">${esc(hd)}</span>${esc(r[k + 1])}</div>`)).join('')}</div>${li.length ? `<div class="chips">${li.map(i => `<button class="chip" data-act="openidea" data-id="${i.id}">${esc(i.title.slice(0, 48))}${i.title.length > 48 ? '…' : ''} · ${esc(i.status)}</button>`).join('')}</div>` : ''}</div>`;
    }).join('');
  } else {
    h += `<h2>Content pillars</h2><div class="card"><ul class="plain">${M.pillars.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div><h2>Channels and cadence</h2><div class="tw"><table class="lt"><thead><tr><th>Channel</th><th>Purpose</th><th>Cadence</th></tr></thead><tbody>${M.cadence.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><h2>Templates and rules</h2>${M.templates.map(t => `<div class="card"><b>${esc(t[0])}</b><p style="margin:4px 0 0">${esc(t[1])}</p></div>`).join('')}<p class="sub">${esc(M.names || '')}</p>`;
  }
  return h;
}

/* ---------- search palette ---------- */
function palRender() {
  const p = ui.pal, box = $('#pal');
  box.hidden = !p.open; document.body.classList.toggle('modal', p.open || !!ui.term);
  if (!p.open) return;
  const r = search(p.q, 24); let res = r.res;
  if (/^(what|how|who|when|which|where|should|can)\b|\?$/i.test(p.q.trim())) res = [{ kind: 'ask', title: 'Ask: ' + p.q.trim(), text: 'Answer from your Prospect CRM and playbooks' }].concat(res);
  p.res = res; p.terms = r.terms; if (p.sel >= res.length) p.sel = 0;
  $('#palres').innerHTML = !p.q.trim() ? `<div class="pe">Search playbooks, scripts, content ideas, prospects and tasks. Questions work too: try “what do I need to do today?”</div>` : res.length ? res.map((c, i) => `<button class="pr ${i === p.sel ? 'on' : ''}" data-act="palgo" data-i="${i}"><span class="pk">${KIND[c.kind]}</span><span class="grow"><b>${hl(c.title, r.terms)}</b><span class="d">${hl(snippet(c.text || '', r.terms, 130), r.terms)}</span></span></button>`).join('') : `<div class="pe">No results for “${esc(p.q)}”.</div>`;
}
function openPal(q) { ui.pal = { open: true, q: q || '', sel: 0, res: [] }; $('#palq').value = ui.pal.q; palRender(); setTimeout(() => $('#palq').focus(), 20); }
function closePal() { ui.pal.open = false; palRender(); }
function goResult(c, terms) {
  if (c.kind === 'term') { ui.pal.open = false; palRender(); openTerm(c.id); return; }
  ui.menu = false; ui.pal.open = false; ui.focus = null;
  if (c.kind === 'ask') { ui.tab = 'dash'; ui.ask = ui.pal.q.trim(); }
  else if (c.kind === 'lib') { ui.tab = 'lib'; ui.libView = 'plan'; ui.libPb = c.pb; ui.libSec = String(c.sec); ui.libQ = (terms || []).join(' '); ui.focus = c.bi !== undefined ? `b-${c.pb}-${c.sec}-${c.bi}` : null; }
  else if (c.kind === 'script') { ui.tab = 'scripts'; ui.sq = ''; ui.sg = ''; ui.spf = 'all'; ui.focus = 'sc-' + c.id; }
  else if (c.kind === 'idea') { ui.tab = 'content'; ui.ctab = 'ideas'; ui.iq = ''; ui.ik = ''; ui.is = ''; ui.iw = false; ui.ipb = 'all'; ui.focus = 'id-' + c.id; }
  else if (c.kind === 'prospect') { ui.tab = 'pipe'; ui.pbf = 'all'; ui.q = c.title.split(' · ')[0]; ui.sf = ''; }
  else if (c.kind === 'partner') ui.tab = 'partners'; else ui.tab = 'today';
  palRender(); render();
  if (ui.focus) setTimeout(() => { const e = document.getElementById(ui.focus); if (e) e.scrollIntoView({ block: 'center' }); }, 30); else window.scrollTo(0, 0);
}

/* ---------- glossary, terms and roadmap ---------- */
const GLMAP = {}, GLNAMES = [];
G.gloss.forEach(g => (g.aka || []).concat(/^[A-Za-z0-9 \-]+$/.test(g.term) ? [g.term] : []).forEach(n => { if (/^\W/.test(n)) return; GLMAP[n.toLowerCase()] = g.k; GLNAMES.push(n); }));
GLNAMES.sort((a, b) => b.length - a.length);
const GLRE = GLNAMES.length ? new RegExp('\\b(' + GLNAMES.map(reEsc).join('|') + ')(?![\\w-])', 'gi') : null;
function gl(text) {
  let h = esc(text); if (!GLRE) return h; const seen = {};
  return h.replace(GLRE, m => { const k = GLMAP[m.toLowerCase()]; if (!k || seen[k]) return m; seen[k] = 1; return `<button type="button" class="term" data-act="term" data-k="${k}">${m}</button>`; });
}
const planBtn = l => `<button type="button" class="b" data-act="termgo" data-pb="${l[0]}" data-sec="${l[1]}">${esc(PB[l[0]].name.split(' ')[0])} §${l[1]}: ${esc(l[2])}</button>`;
function openTerm(k) { ui.term = k; renderTerm(); }
function closeTerm() { ui.term = ''; renderTerm(); }
function renderTerm() {
  const box = $('#termpop'); if (!box) return;
  const g = ui.term && G.gloss.find(x => x.k === ui.term);
  box.hidden = !g; document.body.classList.toggle('modal', !!g || ui.pal.open);
  if (!g) return;
  $('#termbody').innerHTML = `<div class="tb-h"><b>${esc(g.term)}</b><button class="b x" data-act="termclose" aria-label="Close">✕</button></div><p>${esc(g.def)}</p>${g.app ? `<p class="d">In the app: ${esc(g.app)}</p>` : ''}${g.links.length ? `<h4>Read more in the playbook</h4><div class="chips">${g.links.map(planBtn).join('')}</div>` : ''}<p style="margin:12px 0 0"><button class="b" data-act="termgloss">All terms</button></p>`;
}
function glossList() {
  const q = tokens(ui.gq);
  const l = G.gloss.filter(g => !q.length || q.every(t => (g.term + ' ' + g.def + ' ' + (g.aka || []).join(' ')).toLowerCase().includes(t))).sort((a, b) => a.term.localeCompare(b.term));
  return `<p class="d">${l.length} term${l.length === 1 ? '' : 's'}</p>` + (l.length ? l.map(g => `<div class="card gl ${ui.focus === 'gl-' + g.k ? 'focus' : ''}" id="gl-${g.k}"><b>${esc(g.term)}</b><p style="margin:4px 0 6px">${esc(g.def)}</p>${g.app ? `<p class="d">In the app: ${esc(g.app)}</p>` : ''}${g.links.length ? `<div class="chips">${g.links.map(planBtn).join('')}</div>` : ''}</div>`).join('') : '<div class="card d">No terms match.</div>');
}
function vGloss() {
  return `<p class="sub" style="margin-top:12px">Plain-English definitions of the words used in the checklists and playbooks. Underlined words in the checklists open these too.</p><div class="searchrow"><span class="si">${ic('search')}</span><input id="gq" type="search" value="${esc(ui.gq)}" placeholder="Prospect CRM, stakeholder, ICP, consent…" autocomplete="off"></div><div id="glist">${glossList()}</div>`;
}
function vRoadmap() {
  const pb = S.settings.pb, P = PB[pb], R = G.roadmap[pb] || { phases: [], weeks: [], after: [], links: [] }, t = today(), pi = planInfo(pb, t), sd = startOf(pb);
  let tz = 'local time'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
  const endD = addD(sd, 89); let nm = addD(endD, 1); while (dow(nm) !== 1) nm = addD(nm, 1);
  let h = `<div class="card hero"><div class="txt"><b>${esc(P.name)} · ${esc(pi.label)}</b><span class="d">${pi.prep ? pi.toStart + ' day' + (pi.toStart === 1 ? '' : 's') + ' until Day 1. You can use the app now.' : pi.after ? 'Your 90 days ended ' + fmt(endD) + '.' : 'Day 90 is ' + fmt(endD) + '.'}</span>${bar(Math.min(90, Math.max(0, pi.n)), 90)}</div></div>`;
  h += `<h2>When does the plan start?</h2><div class="card"><label class="l" for="sd">Day 1 of the ${esc(P.name)} plan</label><div class="row"><input id="sd" type="date" data-act="startdate" data-pb="${pb}" value="${sd}" style="width:auto"><span class="d">${fmt(sd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div><ul class="plain" style="margin-top:10px"><li><b>Today</b> is the date on your device (${esc(tz)}). It changes at midnight, and the Today page uses it.</li><li><b>Day 1</b> is the date you pick here. Both playbooks assume a Monday. Before it you are in prep, and the app works as normal.</li><li>Each playbook has its own start date. Switch playbook in the sidebar to set the other one.</li><li>To look at other days, use Yesterday, Tomorrow or the date picker at the top of the Today page.</li></ul>${R.calendar ? `<p class="d" style="margin-top:8px">${esc(R.calendar)}</p>` : ''}</div>`;
  h += `<h2>The three phases</h2>` + R.phases.map(ph => { const cur = pi.phase === ph.n, len = ph.to - ph.from + 1, prog = pi.n >= ph.from ? Math.min(len, pi.n - ph.from + 1) : 0; return `<div class="card ${cur ? 'hero' : ''}" style="display:block"><div class="row"><b class="grow">${esc(ph.label)}: ${esc(ph.name)}</b>${cur ? '<span class="pill">You are here</span>' : pi.n > ph.to ? '<span class="pill ok">Done</span>' : ''}</div><p style="margin:6px 0 0">${gl(ph.text)}</p>${bar(prog, len, pi.n > ph.to)}<span class="d">${fmt(addD(sd, ph.from - 1))} to ${fmt(addD(sd, ph.to - 1))}</span></div>`; }).join('');
  h += `<h2>Week by week</h2><div class="tw"><table class="lt"><thead><tr><th>Week</th><th>Milestone</th></tr></thead><tbody>${R.weeks.map((w, i) => `<tr class="${pi.week === i + 1 && !pi.after ? 'now' : ''}"><td class="c0">${esc(w[0])}</td><td>${gl(w[1])}</td></tr>`).join('')}</tbody></table></div>`;
  if (R.targets) h += `<h2>Targets</h2><div class="tw"><table class="lt"><thead><tr>${R.targets.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${R.targets.rows.map(r => `<tr>${r.map((x, i) => `<td class="${i ? '' : 'c0'}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  h += `<p class="d">${esc(R.targetsNote || '')}</p>`;
  h += `<h2>What happens after day 90</h2><div class="card"><ul class="plain">${R.after.map(x => `<li>${gl(x)}</li>`).join('')}</ul></div>`;
  h += `<h2>Day 90 review checklist</h2><div class="card">${G.d90.map((x, i) => { const k = `d90:${pb}:${sd}:${i}`; return `<label class="chk ${S.d90[k] ? 'done' : ''}" style="margin-top:${i ? 8 : 0}px"><input type="checkbox" data-act="d90" data-k="${k}" ${S.d90[k] ? 'checked' : ''}><span class="t"><span class="tx">${esc(x)}</span></span></label>`; }).join('')}</div>`;
  h += `<div class="card"><label class="l" for="nc_date">Start the next 90-day cycle on</label><div class="row"><input id="nc_date" type="date" value="${nm}" style="width:auto"><button class="b p" data-act="newcycle">Start new cycle</button></div><p class="d" style="margin-top:6px">Your prospects, history, XP and badges are kept. Only Day 1 of the plan changes, so the phases and the content calendar restart.</p></div>`;
  h += `<h2>Read the full plan</h2><div class="chips">${R.links.map(planBtn).join('')}</div>`;
  return h;
}

/* ---------- main render ---------- */
function render() {
  const y = window.scrollY;
  if (lite()) { if (!['dash', 'today', 'batch', 'pipe', 'partners', 'find', 'content', 'scripts', 'lib', 'challenge'].includes(ui.tab)) ui.tab = 'today'; if (!['ideas', 'prompts'].includes(ui.ctab)) ui.ctab = 'ideas'; }
  seedPlan(); renderHeader();
  try { $('#view').innerHTML = ({ dash: vDash, today: vToday, batch: vBatch, pipe: vPipe, partners: vPartners, find: vFind, content: vContent, scripts: vScripts, challenge: vChallenge, roadmap: vRoadmap, lib: vLib, progress: vProgress, review: vReview })[ui.tab](); }
  catch (e) { $('#view').innerHTML = '<div class="card">Something went wrong drawing this page: ' + esc(e.message) + '</div>'; console.error(e); }
  window.scrollTo(0, y);
}

/* ---------- actions ---------- */
const prospect = id => S.prospects.find(p => p.id === id);
function setStage(p, stage) { if (p.stage !== stage) { p.stage = stage; p.hist.push({ stage, date: today() }); } if (['Won', 'Lost'].includes(stage)) p.next = ''; }
function outKey(pb, ch) { if (ch !== 'LinkedIn' && ch !== 'Email') return null; return pb === 'nudge' ? 'sent' : ch === 'LinkedIn' ? 'req' : 'email'; }
function bump(k, n, date, pb) {
  const d = day(date || today()), v = n || 1, p = PB[pb] ? pb : S.settings.pb;
  d.n[k] = Math.max(0, (d.n[k] || 0) + v);
  d.np = d.np || {}; const o = d.np[p] = d.np[p] || {}; o[k] = Math.max(0, (o[k] || 0) + v);
}
function touch(p) {
  const t = today(); p.touches++;
  const gap = PB[p.pb].gaps[p.touches]; p.next = gap ? addD(t, gap) : '';
  if (p.stage === 'Discovered') setStage(p, 'Contacted');
  bump(p.touches === 1 ? (outKey(p.pb, p.ch) || 'fu') : 'fu', 1, undefined, p.pb);
}
function copy(txt, btn) {
  const done = () => { if (btn) { const o = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = o; }, 1200); } };
  const fb = () => { const a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} a.remove(); };
  try { navigator.clipboard.writeText(txt).then(done, fb); } catch (e) { fb(); }
}
function download() {
  const b = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = 'infinity-outreach-backup-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function restore(o) {
  if (!o || !Array.isArray(o.prospects)) { alert('That is not a valid backup.'); return; }
  if (!confirm('Replace everything in the app with this backup?')) return;
  S = norm(o); S.meta = {}; evalBadges(true); save(); render(); toast('Backup restored');
}
const val = id => ($('#' + id) ? $('#' + id).value.trim() : '');
const ideaById = id => allIdeas().find(i => i.id === id);
const idState = id => S.ideaState[id] || (S.ideaState[id] = {});
function doAsk(q) { ui.ask = (q || '').trim(); render(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id, t = today(), pb = S.settings.pb;
  const nav = fn => { fn(); render(); };
  switch (a) {
    case 'tab': ui.tab = b.dataset.k; if (ui.tab === 'today') ui.date = ''; ui.menu = false; ui.focus = null; render(); window.scrollTo(0, 0); return;
    case 'menu': ui.menu = !ui.menu; renderHeader(); return;
    case 'theme': { const k = b.dataset.k; try { if (k === 'auto') localStorage.removeItem('infinity_theme'); else localStorage.setItem('infinity_theme', k); } catch (e) {} if (k === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = k; renderHeader(); return; }
    case 'openpb': S.settings.pb = b.dataset.pb; ui.tab = 'today'; ui.date = ''; ui.libPb = ''; save(); render(); window.scrollTo(0, 0); return;
    case 'mode': setLite(b.dataset.k === 'lite'); ui.menu = false; evalBadges(true); save(); render(); window.scrollTo(0, 0); return;
    case 'ctabgo': ui.tab = 'content'; ui.ctab = 'ideas'; ui.ik = b.dataset.k; ui.iq = ''; ui.is = ''; render(); window.scrollTo(0, 0); return;
    case 'lgo': {
      const to = b.dataset.to, g = b.dataset.g || '';
      if (b.dataset.pb) S.settings.pb = b.dataset.pb;
      ui.menu = false; ui.focus = null; ui.date = '';
      if (to === 'find') { ui.tab = 'find'; ui.fg = g; }
      else if (to === 'scripts') { ui.tab = 'scripts'; ui.sg = g; ui.sq = ''; ui.spf = 'cur'; }
      else if (to === 'content') { ui.tab = 'content'; ui.ctab = 'ideas'; ui.ik = g; ui.iq = ''; ui.is = ''; }
      else if (to === 'prompts') { ui.tab = 'content'; ui.ctab = 'prompts'; }
      else ui.tab = to;
      save(); render(); window.scrollTo(0, 0); return;
    }
    case 'batchstart': {
      const nm = val('bn_name') || nextBatchName(); if (S.batch.cur) S.batch.hist.push(Object.assign({}, S.batch.cur, { end: today() }));
      S.batch.cur = { id: uid(), name: nm, pb: val('bn_pb') || 'per', persona: val('bn_persona') || 'Mixed', industry: val('bn_ind'), filter: val('bn_filter'), start: mondayOf(val('bn_start') || nextMonday()) };
      ui.bedit = false; ui.bres = null; ui.paste = ''; ui.pmap = {}; toast(nm + ' started'); save(); render(); window.scrollTo(0, 0); return;
    }
    case 'batchsave': { const c = S.batch.cur; if (!c) return; c.name = val('bn_name') || c.name; c.pb = val('bn_pb') || c.pb; c.persona = val('bn_persona') || c.persona; c.industry = val('bn_ind'); c.filter = val('bn_filter'); c.start = mondayOf(val('bn_start') || c.start); ui.bedit = false; toast('Batch saved'); save(); render(); return; }
    case 'brotuse': {
      const r = S.batch.rot[+b.dataset.i]; if (!r) return;
      if (batchState() === 'live' && !confirm('This ends the current batch (its results stay) and starts ' + r[0] + ' now.')) return;
      if (S.batch.cur) S.batch.hist.push(Object.assign({}, S.batch.cur, { end: today() }));
      S.batch.cur = { id: uid(), name: r[0], pb: r[2], persona: r[1], industry: r[3], filter: '', start: nextMonday() };
      ui.bedit = false; ui.bres = null; ui.paste = ''; ui.pmap = {}; toast(r[0] + ' started'); save(); render(); window.scrollTo(0, 0); return;
    }
    case 'batchedit': ui.bedit = b.dataset.k === '1'; render(); return;
    case 'batchend': { if (!confirm('End this batch now? Its results stay in Batch results.')) return; S.batch.hist.push(Object.assign({}, S.batch.cur, { end: today() })); S.batch.cur = null; ui.bres = null; save(); render(); return; }
    case 'bimport': act(bimport); return;
    case 'bclear': ui.paste = ''; ui.pmap = {}; ui.bmapOpen = false; render(); return;
    case 'bcopyids': if (ui.bres) copy(ui.bres.ids.join('\n'), b); return;
    case 'copyheads': copy(SHEET_HEAD.join('\t'), b); return;
    case 'dnc': { const p = prospect(id); if (!p || !confirm('Mark ' + p.name + ' as do not contact? They leave your follow-ups. Remember to set Status = Do not contact in your Sheet too.')) return; p.dnc = true; p.next = ''; setStage(p, 'Lost'); toast('Marked do not contact'); save(); render(); return; }
    case 'nextidea': ui.lo++; render(); return;
    case 'pubidea': { const st = idState(id), was = st.status; st.status = 'Published'; if (was !== 'Published' && !st.counted) { bump('post', 1, today(), (ideaById(id) || {}).pb); st.counted = true; } toast('Marked published'); evalBadges(false); save(); render(); return; }
    case 'rsopen': ui.rs = true; render(); return;
    case 'rsclose': ui.rs = false; render(); return;
    case 'doreset': {
      if (($('#rs_ok').value || '').trim().toUpperCase() !== 'RESET') { toast('Type RESET to confirm'); $('#rs_ok').focus(); return; }
      const old = S, d = $('#rs_date').value || today(), n = norm({});
      if (ui.rsKeep) { n.scripts = old.scripts; n.scriptEdits = old.scriptEdits; n.ideasUser = old.ideasUser; n.ideaState = {}; Object.keys(old.ideaState || {}).forEach(k => { const v = old.ideaState[k]; n.ideaState[k] = { title: v.title, body: v.body }; }); n.promptsUser = old.promptsUser || []; }
      if (ui.rsGoals) n.goals = old.goals;
      n.settings.pb = old.settings.pb; n.settings.start = { optimai: d, nudge: d }; n.settings.launchMon = d;
      n.updatedAt = Date.now(); S = n; ui.rs = false; ui.date = ''; ui.tab = 'dash'; evalBadges(true); save(); render(); window.scrollTo(0, 0); toast('Fresh start. Day 1 is ' + fmt(d)); return;
    }
    case 'addprompt': { const ti = val('np_t'), bo = val('np_b'); if (!ti || !bo) { toast('Add a title and the prompt'); return; } S.promptsUser.unshift({ id: 'up' + uid(), pb: val('np_pb'), title: ti, p: bo, use: 'My prompt' }); save(); render(); toast('Prompt saved'); return; }
    case 'delprompt': if (!confirm('Delete this prompt?')) return; S.promptsUser = S.promptsUser.filter(p => p.id !== id); save(); render(); return;
    case 'fgroup': ui.fg = b.dataset.k; render(); return;
    case 'ntype': ui.nt = b.dataset.k; render(); return;
    case 'npb': ui.npb = b.dataset.k; render(); return;
    case 'openpbroad': S.settings.pb = b.dataset.pb; ui.tab = 'roadmap'; save(); render(); window.scrollTo(0, 0); return;
    case 'pb': S.settings.pb = b.dataset.k; ui.libPb = ''; save(); render(); return;
    case 'copy': copy(b.dataset.t, b); return;
    case 'lcopy': { const D = LICH.days[+b.dataset.n - 1]; if (D) copy(D.p, b); return; }
    case 'export': download(); return;
    case 'search': openPal(''); return;
    case 'palclose': closePal(); return;
    case 'palgo': goResult(ui.pal.res[+b.dataset.i], ui.pal.terms); return;
    case 'ask': doAsk($('#ask_q').value); return;
    case 'askchip': doAsk(b.dataset.q); return;
    case 'clearask': ui.ask = ''; render(); return;
    case 'gosearch': { const r = search(b.dataset.q, 6); goResult(r.res[+b.dataset.i], r.terms); return; }
    case 'libsec': nav(() => { ui.libSec = b.dataset.s; ui.focus = null; }); window.scrollTo(0, 0); return;
    case 'libview': nav(() => { ui.libView = b.dataset.k; }); return;
    case 'libpb': nav(() => { ui.libPb = b.dataset.k; ui.libSec = ''; }); return;
    case 'ctab': nav(() => { ui.ctab = b.dataset.k; }); return;
    case 'ikind': ui.ik = b.dataset.k; render(); return;
    case 'iweek': ui.iw = !ui.iw; render(); return;
    case 'sgroup': ui.sg = b.dataset.k; render(); return;
    case 'openidea': goResult({ kind: 'idea', id }, []); return;
    case 'editscript': ui.edit = 's:' + id; render(); return;
    case 'editidea': ui.edit = 'i:' + id; render(); return;
    case 'canceledit': ui.edit = null; render(); return;
    case 'fill': ui.fill = id; ui.fillVals = {}; render(); return;
    case 'closefill': ui.fill = null; render(); return;
    case 'copyfilled': { const s = allScripts().find(x => x.id === id); copy(fillText(s.body), b); return; }
    case 'clearfocus': return;
    case 'dnav': ui.date = addD(vdate(), +b.dataset.d); if (ui.date === today()) ui.date = ''; render(); return;
    case 'dtoday': ui.date = ''; render(); return;
    case 'gotoday': if (b.dataset.pb) S.settings.pb = b.dataset.pb; ui.date = b.dataset.date === today() ? '' : b.dataset.date; ui.tab = 'today'; render(); window.scrollTo(0, 0); return;
    case 'term': openTerm(b.dataset.k); return;
    case 'termclose': closeTerm(); return;
    case 'termgo': closeTerm(); goResult({ kind: 'lib', pb: b.dataset.pb, sec: +b.dataset.sec }, []); return;
    case 'termgloss': closeTerm(); ui.tab = 'lib'; ui.libView = 'gloss'; ui.gq = ''; ui.focus = null; ui.menu = false; render(); window.scrollTo(0, 0); return;
  }
  const map = {
    liskip: () => { S.li.skip[b.dataset.n] = true; },
    liunskip: () => { delete S.li.skip[b.dataset.n]; },
    lidone: () => { const n = b.dataset.n, rt = today(); liSet(n, rt, true); day(rt).c[xk('li')] = true; },
    liundo: () => { const n = b.dataset.n, dt = S.li.done[n]; liSet(n, dt, false); if (dt && !liDayOn(dt) && !S.li.wlog[dt] && S.days[dt]) delete S.days[dt].c[xk('li')]; },
    touch: () => touch(prospect(id)),
    replied: () => { const p = prospect(id); setStage(p, 'Replied'); p.next = ''; bump('reply', 1, undefined, p.pb); },
    ctr: () => bump(b.dataset.k, +b.dataset.v, vdate()),
    newcycle: () => { const v = val('nc_date'); if (!v) return false; S.settings.start[pb] = v; ui.date = ''; toast('New cycle starts ' + fmt(v)); },
    del: () => { if (!confirm('Delete this prospect?')) return false; S.prospects = S.prospects.filter(p => p.id !== id); },
    add: () => {
      const name = val('f_name'); if (!name) { $('#f_name').focus(); return false; }
      const sc = val('f_score');
      const p = { id: uid(), pb, name, email: val('f_email'), phone: val('f_phone'), li: val('f_li'), biz: val('f_biz'), seg: val('f_seg'), src: val('f_src'), sig: val('f_sig'), score: sc === '' ? '' : Math.max(0, Math.min(100, +sc)), ch: val('f_ch') || 'LinkedIn', basis: val('f_basis') || BASIS[0], stage: val('f_stage') || 'Discovered', touches: 0, next: '', note: '', created: t, hist: [] };
      p.hist.push({ stage: p.stage, date: t });
      if (p.stage !== 'Discovered') { p.touches = 1; p.next = PB[pb].gaps[1] ? addD(t, PB[pb].gaps[1]) : ''; const k = outKey(pb, p.ch); if (k) bump(k, 1, undefined, pb); }
      bump('res', 1, undefined, pb); S.prospects.unshift(p);
    },
    addp: () => { const n = val('p_name'); if (!n) return false; S.partners.unshift({ id: uid(), name: n, type: val('p_type'), pb: val('p_pb') || 'both', email: val('p_email'), phone: val('p_phone'), next: val('p_next'), sent: 0, rec: 0, last: '' }); },
    pn: () => { const p = S.partners.find(x => x.id === id); p[b.dataset.f] = (p[b.dataset.f] || 0) + 1; },
    ptouch: () => { const p = S.partners.find(x => x.id === id); p.last = t; bump('partner', 1, undefined, (p.pb === 'optimai' || p.pb === 'nudge') ? p.pb : pb); },
    delp: () => { if (!confirm('Remove this contact from your network?')) return false; S.partners = S.partners.filter(p => p.id !== id); },
    addtask: () => { const x = val('t_text'); if (!x) { $('#t_text').focus(); return false; } S.tasks.push({ id: uid(), text: x, due: val('t_due') || t, done: false, doneOn: '', src: 'manual', note: '', created: t }); },
    deltask: () => { S.tasks = S.tasks.filter(x => x.id !== id); },
    snooze: () => { S.tasks.find(x => x.id === id).due = nextWorking(t); },
    carry: () => { const y = b.dataset.y; PB[pb].core.forEach(c => { if (!(S.days[y].c[ck(pb, c[0])])) S.tasks.push({ id: uid(), text: 'Missed ' + fmt(y, { weekday: 'short' }) + ': ' + c[1], due: t, done: false, doneOn: '', src: 'carry', note: '', created: t, core: pb + ':' + c[0] }); }); S.carried[y] = true; },
    dismisscarry: () => { S.carried[b.dataset.y] = true; },
    addgoal: () => { const ti = val('g_title'); if (!ti) { $('#g_title').focus(); return false; } S.goals.push({ id: uid(), title: ti, metric: val('g_metric'), target: Math.max(1, +val('g_target') || 1), period: val('g_period') }); },
    delgoal: () => { S.goals = S.goals.filter(g => g.id !== id); },
    addscript: () => { const ti = val('s_title'), bo = val('s_body'); if (!ti || !bo) return false; S.scripts.push({ id: 'u' + uid(), pb, group: val('s_group') || 'My scripts', title: ti, body: bo }); },
    delscript: () => { if (!confirm('Delete this script?')) return false; S.scripts = S.scripts.filter(s => s.id !== id); },
    savescriptedit: () => {
      const ti = val('se_t'), bo = $('#se_b').value, g = val('se_g') || 'My scripts'; if (!ti || !bo.trim()) return false;
      const cs = C.scripts.find(s => s.id === id);
      if (cs) { if (ti === cs.title && bo === cs.body && g === cs.group) delete S.scriptEdits[id]; else S.scriptEdits[id] = { title: ti, body: bo, group: g }; }
      else { const u = S.scripts.find(s => s.id === id); u.title = ti; u.body = bo; u.group = g; }
      ui.edit = null; toast('Script saved');
    },
    resetscript: () => { delete S.scriptEdits[id]; ui.edit = null; },
    savescript: () => {
      const sec = (C.lib[b.dataset.lp] || []).find(s => String(s.n) === b.dataset.s), blk = sec.blocks[+b.dataset.b];
      let title = 'From ' + PB[b.dataset.lp].name + ' §' + sec.n, i = +b.dataset.b - 1; if (sec.blocks[i] && sec.blocks[i].t === 'h') title = sec.blocks[i].x.replace(/[:()]+$/, '');
      S.scripts.push({ id: 'u' + uid(), pb: b.dataset.lp, group: 'My scripts', title, body: blk.x }); toast('Saved to Scripts');
    },
    istatus: () => 0,
    saveidea: () => {
      const ti = val('ie_t'), bo = $('#ie_b').value; if (!ti) return false;
      const bi = C.ideas.find(i => i.id === id);
      if (bi) { const st = idState(id); st.title = ti === bi.title ? undefined : ti; st.body = bo === bi.body ? undefined : bo; if (st.title === undefined) delete st.title; if (st.body === undefined) delete st.body; }
      else { const u = S.ideasUser.find(i => i.id === id); u.title = ti; u.body = bo; }
      ui.edit = null; toast('Idea saved');
    },
    resetidea: () => { const st = S.ideaState[id] || {}; delete st.title; delete st.body; ui.edit = null; },
    addidea: () => { const ti = val('ni_t'); if (!ti) { $('#ni_t').focus(); return false; } S.ideasUser.unshift({ id: 'u' + uid(), pb, kind: val('ni_k'), title: ti, body: $('#ni_b').value, week: 0 }); },
    delidea: () => { if (!confirm('Delete this idea?')) return false; S.ideasUser = S.ideasUser.filter(i => i.id !== id); delete S.ideaState[id]; }
  };
  if (map[a]) act(map[a]);
});

document.addEventListener('change', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id, t = today(), pb = S.settings.pb;
  if (a === 'pbf') { ui.pbf = b.value; render(); return; }
  if (a === 'bmap') { ui.pmap[b.dataset.h] = b.value; ui.bmapOpen = true; const v = $('#bpv'); if (v) v.innerHTML = bpreviewHTML(); return; }
  if (a === 'bset') { const n = Math.max(1, Math.min(50, parseInt(b.value, 10) || 15)); S.settings[b.dataset.f] = n; save(); render(); return; }
  if (a === 'bminimal') { S.settings.minimal = b.checked; save(); return; }
  if (a === 'dpick') { ui.date = !b.value || b.value === today() ? '' : b.value; render(); return; }
  if (a === 'gmetric') { const h = $('#g_hint'); if (h) h.textContent = METRIC_HELP[b.value] || ''; return; }
  if (a === 'sf') { ui.sf = b.value; render(); return; }
  if (a === 'spf') { ui.spf = b.value; ui.sg = ''; render(); return; }
  if (a === 'ipb') { ui.ipb = b.value; render(); return; }
  if (a === 'is') { ui.is = b.value; render(); return; }
  if (a === 'revwk') { ui.revWk = b.value; render(); return; }
  if (a === 'libselect') { ui.libSec = b.value; ui.focus = null; render(); window.scrollTo(0, 0); return; }
  if (a === 'importfile') { const f = b.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { restore(JSON.parse(r.result)); } catch (x) { alert('That is not a valid backup.'); } }; r.readAsText(f); b.value = ''; return; }
  const map = {
    ppb: () => { ui.ppb = b.value; },
    brot: () => { const r = S.batch.rot[+b.dataset.i]; if (r) r[+b.dataset.f] = b.value; },
    lt: () => toggleLite(b.dataset.date || vdate(), b.dataset.pb, b.dataset.id, b.checked),
    rskeep: () => { ui.rsKeep = b.checked; return false; },
    rsgoals: () => { ui.rsGoals = b.checked; return false; },
    xchk: () => { const dt = b.dataset.date || vdate(), k = b.dataset.k; day(dt).c[xk(k)] = b.checked; if (k === 'li') liTick(dt, b.checked, b.dataset.n ? +b.dataset.n : 0, b.dataset.prof, b.dataset.wid); },
    lprof: () => { if (b.checked) S.li.prof[b.dataset.id] = true; else delete S.li.prof[b.dataset.id]; },
    chk: () => { day(b.dataset.date || vdate()).c[ck(b.dataset.pb || pb, b.dataset.k)] = b.checked; },
    startdate: () => { if (b.value) S.settings.start[b.dataset.pb] = b.value; },
    d90: () => { if (b.checked) S.d90[b.dataset.k] = true; else delete S.d90[b.dataset.k]; },
    pbasis: () => { prospect(id).basis = b.value; },
    tdue: () => { if (b.value) S.tasks.find(x => x.id === id).due = b.value; },
    tt: () => { const x = S.tasks.find(q => q.id === id); x.done = b.checked; x.doneOn = b.checked ? t : ''; },
    stage: () => setStage(prospect(id), b.value),
    due: () => { prospect(id).next = b.value; },
    rec: () => { if (b.checked) S.rec[b.dataset.k] = true; else delete S.rec[b.dataset.k]; },
    launch: () => { if (b.checked) S.launch[b.dataset.k] = true; else delete S.launch[b.dataset.k]; },
    istatus: () => {
      const i = ideaById(id), st = idState(id), was = st.status || 'Idea'; st.status = b.value;
      if (b.value === 'Published' && was !== 'Published' && ['post', 'founder', 'page'].includes(i.kind) && !st.counted) { bump('post', 1, undefined, i.pb); st.counted = true; }
      if (b.value !== 'Published') { /* keep counted flag so toggling does not double count */ }
    }
  };
  if (map[a]) act(map[a]);
});

document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'bpaste') { ui.paste = e.target.value; ui.bres = null; const v = $('#bpv'); if (v) v.innerHTML = bpreviewHTML(); return; }
  if (id === 'q') { ui.q = e.target.value; const l = $('#plist'); if (l) { l.innerHTML = plist(); $('#pcount').textContent = filtered().length; } return; }
  if (id === 'libq') { ui.libQ = e.target.value; ui.focus = null; if (tokens(ui.libQ).length) ui.libSec = ui.libSec === 'all' ? 'all' : ''; const l = $('#libbody'); if (l) l.innerHTML = libBody(); return; }
  if (id === 'sq') { ui.sq = e.target.value; const l = $('#slist'); if (l) l.innerHTML = scriptsList(); return; }
  if (id === 'iq') { ui.iq = e.target.value; const l = $('#ilist'); if (l) l.innerHTML = ideasList(); return; }
  if (id === 'fd_city') { S.settings.find.city = e.target.value; save(); rerenderFind(); return; }
  if (id === 'fd_ind') { S.settings.find[S.settings.pb] = Object.assign({}, S.settings.find[S.settings.pb], { industry: e.target.value }); save(); rerenderFind(); return; }
  if (id === 'pq') { ui.pq = e.target.value; const l = $('#plistp'); if (l) l.innerHTML = promptsList(); return; }
  if (id === 'gq') { ui.gq = e.target.value; const l = $('#glist'); if (l) l.innerHTML = glossList(); return; }
  if (id === 'palq') { ui.pal.q = e.target.value; ui.pal.sel = 0; palRender(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, i = b.dataset.id;
  if (a === 'fillv') { ui.fillVals[b.dataset.k] = b.value; const s = allScripts().find(x => x.id === ui.fill), p = $('#fillprev'); if (s && p) p.textContent = fillText(s.body); return; }
  if (a === 'pf') { prospect(i)[b.dataset.f] = b.value.trim(); save(); return; }
  if (a === 'tnote') { S.tasks.find(x => x.id === i).note = b.value; save(); return; }
  if (a === 'plan') { const k = nextWorking(vdate()); const arr = S.plan[k] || (S.plan[k] = ['', '', '']); arr[+b.dataset.i] = b.value; delete S.planSeeded[k]; }
  else if (a === 'note') prospect(i).note = b.value;
  else if (a === 'pnext') S.partners.find(x => x.id === i).next = b.value;
  else if (a === 'rev') { const w = b.dataset.wk, pb = S.settings.pb; ((S.reviews[w] = S.reviews[w] || {})[pb] = S.reviews[w][pb] || {})[b.dataset.i] = b.value; }
  else return;
  save();
});
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.act === 'rev') { evalBadges(false); save(); renderHeader(); } });

document.addEventListener('keydown', e => {
  const p = ui.pal;
  if (e.key === 'Escape' && ui.term) { closeTerm(); return; }
  if (e.target.id === 'ask_q' && e.key === 'Enter') { e.preventDefault(); doAsk(e.target.value); return; }
  if (p.open) {
    if (e.key === 'Escape') { closePal(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); p.sel = Math.min(p.res.length - 1, p.sel + 1); palRender(); const el = $('.pr.on'); if (el) el.scrollIntoView({ block: 'nearest' }); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); p.sel = Math.max(0, p.sel - 1); palRender(); const el = $('.pr.on'); if (el) el.scrollIntoView({ block: 'nearest' }); return; }
    if (e.key === 'Enter' && p.res[p.sel]) { e.preventDefault(); goResult(p.res[p.sel], p.terms); return; }
    return;
  }
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''));
  if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openPal(''); }
});

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(false); else if (dirty) push(); });
window.addEventListener('online', () => { if (dirty) push(); else pull(false); });
window.addEventListener('pagehide', () => { if (dirty) push(); });

/* ---------- Find prospects: search prompts ---------- */
const FIND = window.FIND || { optimai: [], nudge: [] };
function findFill(txt, pb) { const f = S.settings.find, o = f[pb] || {}; return txt.replace(/\{city\}/g, f.city || 'Melbourne').replace(/\{industry\}/g, o.industry || '').replace(/\{role\}/g, o.role || ''); }
function findUrl(it, q, pb) {
  const e = encodeURIComponent, city = S.settings.find.city || 'Melbourne';
  switch (it.kind) {
    case 'lip': return 'https://www.linkedin.com/search/results/people/?keywords=' + e(q);
    case 'lic': return 'https://www.linkedin.com/search/results/companies/?keywords=' + e(q);
    case 'lit': return 'https://www.linkedin.com/search/results/content/?keywords=' + e(q) + '&datePosted=%22past-week%22&sortBy=%22date_posted%22';
    case 'lij': return 'https://www.linkedin.com/jobs/search/?keywords=' + e(q) + '&f_TPR=r604800';
    case 'gn': return 'https://www.google.com/search?tbm=nws&tbs=qdr:m&q=' + e(q);
    case 'gm': return 'https://www.google.com/maps/search/' + e(q);
    case 'seek': return 'https://www.seek.com.au/' + e(q.trim().replace(/\s+/g, '-')) + '-jobs/in-' + e(city.trim().replace(/\s+/g, '-'));
    default: return 'https://www.google.com/search?q=' + e(q);
  }
}
const FIND_WHERE = { lip: 'LinkedIn search bar', lic: 'LinkedIn search bar', lit: 'LinkedIn search bar', lij: 'LinkedIn Jobs', g: 'Google', gn: 'Google News', gm: 'Google Maps', seek: 'Seek' };
function rerenderFind() { const el = document.activeElement, id = el && el.id, pos = el && el.selectionStart; render(); const n = id && document.getElementById(id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
function vFind() {
  const pb = S.settings.pb, P = PB[pb], f = S.settings.find, o = f[pb] || {}, items = FIND[pb] || [], groups = [...new Set(items.map(i => i.g))], t = vdate();
  const list = items.filter(i => !ui.fg || i.g === ui.fg);
  let h = `<p class="sub" style="margin-top:12px">Copy-ready searches for ${esc(P.name)} discovery. Paste the text into the place shown, or press Open to run it. Fill in your city and industry once and every search updates.</p>`;
  h += `<div class="card hero"><div class="txt"><b>Today’s source</b><span class="d">${esc(P.focus[dow(today())] || '')}</span></div></div>`;
  h += `<div class="form"><div><label class="l" for="fd_city">City or region</label><input id="fd_city" data-act="fcity" value="${esc(f.city)}"></div><div><label class="l" for="fd_ind">Industry or keyword</label><input id="fd_ind" data-act="find_ind" value="${esc(o.industry || '')}" placeholder="${pb === 'nudge' ? 'SaaS, fintech, health tech' : 'accounting, recruitment, plumbing'}"></div></div>`;
  h += `<div class="chips" style="margin-bottom:10px"><button class="chip ${!ui.fg ? 'on' : ''}" data-act="fgroup" data-k="">All</button>${groups.map(g => `<button class="chip ${ui.fg === g ? 'on' : ''}" data-act="fgroup" data-k="${esc(g)}">${esc(g)}</button>`).join('')}</div>`;
  h += list.map(it => { const q = findFill(it.q, pb), where = findFill(it.where, pb); return `<div class="card find"><div class="row"><div class="grow"><b>${esc(findFill(it.t, pb))}</b> <span class="pill">${esc(it.g)}</span></div></div><p class="d" style="margin:4px 0 6px"><b>Type this into ${esc(FIND_WHERE[it.kind])}:</b></p><pre class="q">${esc(q)}</pre><p class="d" style="margin:6px 0 0">${esc(where)}</p>${it.note ? `<p class="tip" style="margin:6px 0 0"><b>Tip:</b> ${esc(it.note)}</p>` : ''}<div class="row" style="margin-top:8px"><button class="b p" data-act="copy" data-t="${esc(q)}">Copy search</button><a class="b" href="${esc(findUrl(it, q, pb))}" target="_blank" rel="noopener noreferrer">Open</a></div></div>`; }).join('');
  h += `<h2>After you find someone</h2><div class="card"><ol style="margin:0;padding-left:20px"><li>Open the profile or site and confirm they are real and current.</li><li>Note one observable signal and keep the source link.</li><li>Score them and decide: approach, nurture or drop.</li><li>Add them in Pipeline. Researching counts toward your goals automatically.</li></ol><div class="row" style="margin-top:10px"><button class="b p" data-act="tab" data-k="pipe">Go to Pipeline</button><button class="b" data-act="tab" data-k="scripts">Open scripts</button></div></div>`;
  return h;
}
/* ---------- LITE (travel) mode ---------- */
const lite = () => !!(S.lite && S.lite.on);
const lk = (pb, id) => pb + ':' + id;
const liteDay = d => S.lite.days[d] || (S.lite.days[d] = { c: {} });
const liteTick = (date, pb, c) => !!(S.lite.days[date] && S.lite.days[date].c[lk(pb, c[0])]);
function liteMins(date, pb) { return LITE[pb].core.reduce((a, c) => a + (liteTick(date, pb, c) ? c[2] : 0), 0); }
function liteCoreDone(date, pb) { return LITE[pb].core.every(c => liteTick(date, pb, c)); }
function liteFullDone(date, pb) { return liteCoreDone(date, pb) && LITE[pb].extra.every(c => liteTick(date, pb, c)); }
const liteDone = date => PBS.some(pb => liteCoreDone(date, pb));
function liteXP(date) {
  let x = 0; if (!S.lite.days[date]) return 0;
  PBS.forEach(pb => {
    LITE[pb].core.forEach(c => { if (liteTick(date, pb, c)) x += LITE_XP; });
    LITE[pb].extra.forEach(c => { if (liteTick(date, pb, c)) x += LITE_EXTRA_XP; });
    if (liteCoreDone(date, pb)) x += LITE_BONUS;
    if (liteFullDone(date, pb)) x += LITE_FULL;
  });
  return x;
}
function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
function toggleLite(date, pb, id, on) {
  const it = LITE[pb] && LITE[pb].core.concat(LITE[pb].extra).find(c => c[0] === id); if (!it) return false;
  const key = lk(pb, id), d = liteDay(date); if (!!d.c[key] === on) return false;
  const was = liteCoreDone(date, pb);
  if (on) d.c[key] = true; else delete d.c[key];
  const n = it[4] || {}; Object.keys(n).forEach(k => bump(k, on ? n[k] : -n[k], date, pb));
  if (!was && liteCoreDone(date, pb)) { toast('🎉 Lite core done. Momentum kept.'); confetti(); }
}
function setLite(on) {
  const t = today(); if (on === lite()) return;
  if (on) { S.lite.on = true; S.lite.since = t; ui.tab = 'today'; ui.date = ''; ui.ik = 'ready'; ui.ipb = 'cur'; toast('✈ Lite mode on. Your 90-day plan is paused.'); return; }
  const since = S.lite.since || t, sd = S.days[since], hadMain = !!sd && Object.values(sd.c).some(Boolean);
  const shift = Math.max(0, daysBetween(since, t) - (hadMain ? 1 : 0));
  if (shift) PBS.forEach(pb => { S.settings.start[pb] = addD(S.settings.start[pb], shift); });
  S.lite.log.push({ from: since, to: t, paused: shift }); S.lite.on = false; S.lite.since = ''; ui.tab = 'dash'; ui.date = ''; ui.ik = '';
  toast(shift ? 'Welcome back. Plan paused ' + shift + ' day' + (shift === 1 ? '' : 's') + '. ' + planInfo(S.settings.pb, t).label + ' resumes today.' : 'Back in full mode.');
}
function liteSummary(pb, t) {
  const L = LITE[pb], left = L.core.filter(c => !liteTick(t, pb, c)), m = liteMins(t, pb);
  return `<p class="sub">${esc(PB[pb].name)} Lite · ${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}. ${m} of 30 minutes done.</p>` + (left.length ? `<ul class="steps">${left.map(c => `<li><span>${esc(c[1])} <span class="d" style="display:inline">· ${c[2]} min</span></span></li>`).join('')}</ul><button class="b p" data-act="tab" data-k="today">Open Lite Today</button>` : '<p class="d">Lite core is done. Optional extras are on the Lite Today page.</p>');
}
const LITE_SLOT = { 1: 'me', 2: 'page', 3: 'me', 4: 'page', 5: 'article', 6: 'me', 0: 'me' };
const SLOT_LABEL = { me: 'Your own post (founder profile)', page: 'Company page post', article: 'Article' };
function liteSlot(date) { return LITE_SLOT[dow(date) % 7] || 'me'; }
function liteIdea(pb, date) {
  const slot = liteSlot(date), all = allIdeas().filter(i => i.pb === pb && i.status !== 'Published' && i.meta && i.meta.ready);
  let c = all.filter(i => i.meta.slot === slot); if (!c.length) c = all;
  return c.length ? c[(daysBetween('2026-01-01', date) + ui.lo) % c.length] : null;
}
function vLite() {
  const rt = today(), t = vdate(), isT = t === rt, past = t < rt, fut = t > rt, pb = S.settings.pb, P = PB[pb], L = LITE[pb], d = S.lite.days[t] || { c: {} }, st = stats();
  const mins = liteMins(t, pb), pct = Math.round(mins / 30 * 100), full = liteCoreDone(t, pb);
  const row = (c, ex) => { const on = liteTick(t, pb, c); return `<div class="card chkrow ${on ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="lt" data-pb="${pb}" data-id="${c[0]}" data-date="${t}" ${on ? 'checked' : ''} ${fut ? 'disabled' : ''}><span class="t"><b>${esc(c[1])}</b><span class="mins">${ex ? '+' : ''}${c[2]} min</span><span class="d">${gl(c[3])}</span></span></label>${detailHTML(pb, c[5])}${liteLinks(pb, c[0])}</div>`; };
  const next = L.core.find(c => !liteTick(t, pb, c));
  const since = S.lite.since || rt, paused = daysBetween(since, rt);
  let h = `<div class="litebar"><span>✈ <b>Lite mode</b> · ${paused > 0 ? 'plan paused ' + paused + ' day' + (paused === 1 ? '' : 's') + ', ' + esc(planInfo(pb, since).label) + ' held' : 'plan paused'}</span><button class="b" data-act="mode" data-k="full">Back to full mode</button></div>`;
  h += `<div class="seg">${PBS.map(k => `<button class="${pb === k ? 'on' : ''}" data-act="pb" data-k="${k}">${esc(PB[k].name.split(' ')[0])}</button>`).join('')}</div>`;
  h += `<div class="datenav" style="margin-top:10px"><button class="b" data-act="dnav" data-d="-1" aria-label="Previous day">← ${esc(relDay(addD(t, -1)).slice(0, 9))}</button><div class="dn-mid"><b>${relDay(t)}</b><span class="d">${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</span></div><button class="b" data-act="dnav" data-d="1" aria-label="Next day">${esc(relDay(addD(t, 1)).slice(0, 9))} →</button></div>`;
  if (past) h += `<div class="notice">Looking back at ${fmt(t)}. Tick anything you did that day.</div>`;
  if (fut) h += `<div class="notice">Planning view for ${fmt(t)}. Add tasks for that day and see what is due. Ticking opens on the day.</div>`;
  h += fut ? `<div class="card hero"><div class="txt"><b>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</b><span class="d">Your Lite 30 will be: ${L.core.map(c => esc(c[1])).join(', ')}.</span></div></div>` : `<div class="card hero"><div class="ring" style="--p:${pct}"><span>${pct}%</span></div><div class="txt"><b>${full ? 'Lite core done' : mins + ' of 30 minutes'}</b><span class="d">${next ? 'Next: ' + esc(next[1]) + ' (' + next[2] + ' min)' : 'Everything essential is done. Optional extras below keep the momentum going.'}</span><div class="chips"><span class="chip">🔥 ${st.streak}-day streak</span><span class="chip">⭐ ${liteXP(t)} Lite XP ${isT ? 'today' : ''}</span><span class="chip">Level ${st.lv}</span></div></div></div>`;
  if (isT) h += batchCard(t);
  h += `<h2>Lite 30 <small>${esc(P.name)}</small></h2>` + bar(mins, 30, full) + (isT ? contactQueueHTML(t, pb, fut ? 'disabled' : '') : '') + L.core.map(c => row(c, false)).join('');
  h += `<h2>Optional +30</h2>` + L.extra.map(c => row(c, true)).join('');
  const ck4 = pb === 'nudge' ? ['sent', 'reply', 'call', 'post'] : ['req', 'reply', 'call', 'post'], dn = (S.days[t] || { n: {} }).n;
  if (!fut) h += `<h2>${isT ? 'Today’s' : esc(relDay(t)) + '’s'} numbers</h2><div class="grid">` + ck4.map(k => `<div class="card ctr"><div class="d">${CT[k]}</div><div class="n">${dn[k] || 0}</div><div class="btns"><button data-act="ctr" data-k="${k}" data-v="-1" aria-label="Minus ${CT[k]}">−</button><button data-act="ctr" data-k="${k}" data-v="1" aria-label="Plus ${CT[k]}">+</button></div></div>`).join('') + `</div>`;
  if (!past) {
    const due = dueList(t);
    h += `<h2>Follow-ups due <small>${due.length}</small></h2>`;
    h += due.length ? due.slice(0, 6).map(p => `<div class="card due"><div class="row"><div class="grow"><b>${esc(p.name)}</b> ${pbTag(p.pb)}<span class="d">${esc(p.biz)} · ${p.stage} · touch ${p.touches} of ${PB[p.pb].max}</span>${contactLine(p)}</div><button class="b p" data-act="touch" data-id="${p.id}">Log touch</button><button class="b" data-act="replied" data-id="${p.id}">They replied</button></div></div>`).join('') + (due.length > 6 ? `<p class="d">${due.length - 6} more in Pipeline.</p>` : '') : `<div class="card d">Nothing due. Connect with 5 new people to keep the pipeline moving.</div>`;
    const slot = liteSlot(t), idea = liteIdea(pb, t);
    h += `<h2>Content ${fut ? 'for ' + esc(relDay(t)) : 'out today'} <small>${esc(SLOT_LABEL[slot])}</small></h2><p class="d" style="margin:-4px 0 8px">Mon your post · Tue page post · Wed your post · Thu page post · Fri article · weekend your post. Copy, tweak one line, post.</p>`;
    h += idea ? `<div class="card idea"><b>${esc(idea.title)}</b><div class="chips"><span class="pill">${esc(KL[idea.kind] || idea.kind)}</span><span class="pill ok">Ready to post</span></div><pre style="max-height:340px;overflow:auto">${esc(idea.body)}</pre><div class="row" style="margin-top:8px"><button class="b p" data-act="copy" data-t="${esc(idea.body)}">Copy draft</button><button class="b" data-act="pubidea" data-id="${idea.id}">Mark published</button><button class="b x" data-act="nextidea">Another one</button><button class="b x" data-act="ctabgo" data-k="ready">More ready-to-post</button></div></div>` : `<div class="card d">You have used every ready-to-post draft. Open Content > AI prompts to write more.</div>`;
  }
  if (!fut || true) h += liBlockHTML(t, fut ? 'disabled' : '', true);
  const tasks = tasksFor(t);
  h += `<h2>Tasks <small>${tasks.filter(x => !x.done).length} open</small></h2>` + (tasks.length ? tasks.map(taskRow).join('') : '') + `<div class="row"><input id="t_text" class="grow" placeholder="Add a task…" aria-label="Task text"><input id="t_due" type="date" value="${t >= rt ? t : rt}" style="width:150px" aria-label="Due date"><button class="b p" data-act="addtask">Add</button></div>`;
  h += `<details class="card" style="margin-top:14px"><summary>Quick add a prospect</summary><div class="form" style="margin-top:8px"><div><label class="l" for="f_name">Name</label><input id="f_name"></div><div><label class="l" for="f_biz">Business</label><input id="f_biz"></div><div><label class="l" for="f_email">Email</label><input id="f_email" type="email" inputmode="email"></div><div><label class="l" for="f_phone">Phone</label><input id="f_phone" type="tel" inputmode="tel"></div></div><button class="b p" data-act="add">Add prospect</button></details>`;
  const bd = BADGES.filter(x => S.badges[x[0]]).sort((a, b) => S.badges[a[0]] < S.badges[b[0]] ? 1 : -1).slice(0, 6);
  h += `<h2>Badges</h2><div class="card"><div class="chips" style="margin:0">${bd.length ? bd.map(x => `<span class="chip" title="${esc(x[3])}">${x[1]} ${x[2]}</span>`).join('') : '<span class="d">Finish a Lite day to earn your first Lite badge.</span>'}</div></div>`;
  h += `<p class="d" style="margin-top:12px">Lite days never touch your 90-day plan. Switching back to full mode picks the plan up exactly where you left it.</p>`;
  return h;
}

function batchName(bid) { const c = S.batch.cur; if (c && c.id === bid) return c.name; const h = S.batch.hist.find(x => x.id === bid); return h ? h.name : 'Batch'; }
/* ---------- BATCH: weekly themed batch, daily 15, paste import ---------- */
const BFIELDS = [
  ['id', 'ID', ['id', 'sid', 'row id', 'record id', 'contact id', 'uid', 'unique id']],
  ['name', 'Full name', ['name', 'full name', 'contact', 'contact name']],
  ['first', 'First name', ['first name', 'firstname', 'first', 'given name']],
  ['last', 'Last name', ['last name', 'lastname', 'surname', 'last', 'family name']],
  ['biz', 'Business', ['business', 'company', 'organisation', 'organization', 'business name', 'company name', 'agency', 'employer']],
  ['role', 'Role', ['role', 'title', 'job title', 'position']],
  ['industry', 'Industry', ['industry', 'sector', 'category']],
  ['persona', 'Persona', ['persona', 'contact type', 'type']],
  ['playbook', 'Playbook', ['playbook', 'brand', 'lead playbook']],
  ['track', 'Track (Sell or Refer)', ['track']],
  ['email', 'Email', ['email', 'email address', 'e mail']],
  ['emailtype', 'Email type', ['email type', 'email basis', 'emailtype']],
  ['phone', 'Phone', ['phone', 'mobile', 'phone number', 'telephone']],
  ['li', 'LinkedIn URL', ['linkedin', 'linkedin url', 'linkedin profile', 'li', 'linkedin link']],
  ['city', 'City', ['city', 'location', 'region']],
  ['source', 'Source', ['source', 'list source', 'origin']],
  ['status', 'Status', ['status']],
  ['notes', 'Notes', ['notes', 'note', 'comments']]
];
const SHEET_HEAD = ['ID', 'Batch', 'Added', 'Added date', 'Name', 'First name', 'Last name', 'Business', 'Role', 'Industry', 'Persona', 'Playbook', 'Track', 'Email', 'Email type', 'Phone', 'LinkedIn', 'City', 'Source', 'Status', 'Notes'];
const bnorm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const BPERSONAS = ['Agency owners', 'Business owners', 'Senior creative staff', 'Mixed'];
function batchState() { const b = S.batch.cur; if (!b) return 'none'; return today() <= addD(b.start, 6) ? 'live' : 'ended'; }
function batchN() { return lite() ? (S.settings.liteN || 5) : (S.settings.dailyN || 15); }
function batchRecs(bid) { return S.prospects.filter(p => p.bid === bid).concat(S.partners.filter(p => p.bid === bid)); }
function addedOn(d) { const b = S.batch.cur; if (!b) return 0; return batchRecs(b.id).filter(p => p.created === d).length; }
function nextBatchName() { const nums = S.batch.hist.concat(S.batch.cur ? [S.batch.cur] : []).map(x => parseInt((String(x.name).match(/(\d+)\s*$/) || [])[1], 10)).filter(n => n > 0); return 'Batch ' + (nums.length ? Math.max(...nums) + 1 : S.batch.hist.length + (S.batch.cur ? 1 : 0) + 1); }
function nextMonday() { const t = today(); return dow(t) === 6 || dow(t) === 0 ? addD(mondayOf(t), 7) : mondayOf(t); }
function bstats(list) {
  const idx = p => STAGES.indexOf(p.stage), pr = list.filter(p => p.stage !== undefined);
  return { added: list.length, contacted: pr.filter(p => p.touches > 0).length, replied: pr.filter(p => idx(p) >= 2 && idx(p) <= 7).length, calls: pr.filter(p => idx(p) >= 3 && idx(p) <= 7).length, won: pr.filter(p => p.stage === 'Won').length, refer: list.length - pr.length };
}
function parseTable(text) {
  text = String(text || '').replace(/\r\n?/g, '\n').replace(/^\n+/, '');
  if (!text.trim()) return [];
  const d = text.split('\n')[0].includes('\t') ? '\t' : ',', rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"' && cell === '') q = true;
    else if (ch === d) { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell); rows.push(row);
  return rows.filter(r => r.some(c => c.trim()));
}
function bclass(c) {
  const cur = S.batch.cur, per = bnorm(c.persona + ' ' + c.role), pbn = bnorm(c.playbook), refer = /refer|stakeholder|introduc/.test(bnorm(c.track));
  let pb = /optimai/.test(pbn) ? 'optimai' : /nudge/.test(pbn) ? 'nudge' : /both/.test(pbn) ? 'both' : '';
  if (refer) pb = pb || 'both';
  else {
    if (!pb || pb === 'both') pb = cur && PB[cur.pb] ? cur.pb : (/agency|creative|designer|art director|brand|marketing/.test(per) ? 'nudge' : 'optimai');
  }
  const et = bnorm(c.emailtype), mailOk = !!c.email && /published|public|role/.test(et) && !/not |unknown|personal/.test(et + ' ');
  return { kind: refer ? 'refer' : 'sell', pb, mail: !c.email ? '' : mailOk ? 'ok' : 'no' };
}
function bprep() {
  const rows = parseTable(ui.paste);
  if (rows.length < 2) return { rows, headers: [], map: [], items: [], n: rows.length };
  const headers = rows[0].map(h => h.trim()), saved = S.settings.map || {};
  const map = headers.map(h => { const k = bnorm(h); if (ui.pmap[k] !== undefined) return ui.pmap[k]; if (saved[k] !== undefined) return saved[k]; const f = BFIELDS.find(x => x[2].includes(k)); return f ? f[0] : ''; });
  const all = S.prospects.concat(S.partners), emails = new Set(all.map(p => (p.email || '').toLowerCase()).filter(Boolean)), nbs = new Set(all.map(p => bnorm(p.name + ' ' + (p.biz || '')))), inPaste = new Set(), items = [];
  rows.slice(1, 301).forEach((r, ri) => {
    const c = {}; map.forEach((f, i) => { if (f && c[f] === undefined) c[f] = (r[i] || '').trim(); });
    c.name = c.name || [c.first, c.last].filter(Boolean).join(' ');
    const it = { c, ri: ri + 2, st: 'ok', why: '' }, key = c.id || ((c.email || '').toLowerCase()) || bnorm(c.name + ' ' + (c.biz || ''));
    if (!c.name) { it.st = 'bad'; it.why = 'No name'; }
    else if (/do not contact|dnc|unsub|dead|inactive|bounce|invalid|opt.?out/i.test(c.status || '')) { it.st = 'blocked'; it.why = c.status; }
    else if ((c.id && S.batch.seen[c.id]) || (c.email && emails.has(c.email.toLowerCase())) || nbs.has(bnorm(c.name + ' ' + (c.biz || ''))) || inPaste.has(key)) { it.st = 'dup'; it.why = 'Already added'; }
    inPaste.add(key); Object.assign(it, bclass(c)); items.push(it);
  });
  return { rows, headers, map, items, n: rows.length - 1, capped: rows.length - 1 > 300 };
}
function rotHTML() {
  const used = S.batch.hist.map(x => x.name), cur = S.batch.cur ? S.batch.cur.name : '', rot = S.batch.rot;
  const nextI = rot.findIndex(r => !used.includes(r[0]) && r[0] !== cur);
  const pbo = (v, i) => `<select data-act="brot" data-i="${i}" data-f="2" aria-label="Playbook">${[['optimai', 'OptimAI'], ['nudge', 'Nudge'], ['per', 'Per contact']].map(x => `<option value="${x[0]}" ${v === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>`;
  const pso = (v, i) => `<select data-act="brot" data-i="${i}" data-f="1" aria-label="Persona">${BPERSONAS.map(x => `<option ${v === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  return `<h2>Your 8-week rotation <small>one batch a week</small></h2><p class="d" style="margin:0 0 8px">A new theme every week so the same group never sits in front of you for three weeks. Edit any row to fit your list. “Use” starts that batch. Week 8 is a placeholder: pick whatever the Batch results below say is working best.</p>` +
    rot.map((r, i) => { const st = r[0] === cur ? '<span class="pill ok">Current</span>' : used.includes(r[0]) ? '<span class="pill">Done</span>' : i === nextI ? '<span class="pill warn">Next</span>' : ''; return `<div class="card rotrow ${r[0] === cur ? 'batchc' : ''}"><div class="row"><b>Week ${i + 1}</b>${st}</div><div class="form"><div><label class="l">Batch name</label><input data-act="brot" data-i="${i}" data-f="0" value="${esc(r[0])}"></div><div><label class="l">Who</label>${pso(r[1], i)}</div><div><label class="l">Playbook</label>${pbo(r[2], i)}</div><div><label class="l">Industry or focus</label><input data-act="brot" data-i="${i}" data-f="3" value="${esc(r[3])}"></div></div>${r[0] === cur || used.includes(r[0]) ? '' : `<button class="b ${i === nextI ? 'p' : ''}" data-act="brotuse" data-i="${i}">Use as this week’s batch</button>`}</div>`; }).join('');
}
function bform(b, isNew) {
  const v = b || { name: nextBatchName(), pb: 'per', persona: 'Business owners', industry: '', filter: '', start: nextMonday() };
  return `<div class="form"><div><label class="l" for="bn_name">Batch name</label><input id="bn_name" value="${esc(v.name)}"></div>
 <div><label class="l" for="bn_persona">Who is in it</label><select id="bn_persona">${BPERSONAS.map(x => `<option ${v.persona === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
 <div><label class="l" for="bn_pb">Playbook</label><select id="bn_pb"><option value="per" ${v.pb === 'per' ? 'selected' : ''}>Per contact (Playbook column)</option><option value="optimai" ${v.pb === 'optimai' ? 'selected' : ''}>OptimAI</option><option value="nudge" ${v.pb === 'nudge' ? 'selected' : ''}>Nudge Digital</option></select></div>
 <div><label class="l" for="bn_ind">Industry or focus</label><input id="bn_ind" value="${esc(v.industry)}" placeholder="recruitment, accounting, SaaS…"></div>
 <div><label class="l" for="bn_start">Week starts (Monday)</label><input id="bn_start" type="date" value="${v.start}"></div>
 <div><label class="l" for="bn_filter">Sheet filter (what to search for)</label><input id="bn_filter" value="${esc(v.filter)}" placeholder="Batch is “${esc(v.name)}” and Added is No"></div></div>
 <button class="b p" data-act="${isNew ? 'batchstart' : 'batchsave'}">${isNew ? 'Start this batch' : 'Save changes'}</button>${isNew ? '' : '<button class="b" data-act="batchedit" data-k="0">Cancel</button>'}`;
}
function batchCard(t) {
  const st = batchState(), N = batchN(), b = S.batch.cur;
  if (st !== 'live') return `<div class="card batchc"><div class="row"><div class="grow"><b>${st === 'ended' ? esc(b.name) + ' has ended' : 'No batch set'}</b><span class="d">${st === 'ended' ? 'Start this week’s batch so today’s ' + N + ' has something to work from.' : 'A batch is the themed set of contacts you work for one week. Set one up, then add ' + N + ' a day from your Sheet.'}</span></div><button class="b p" data-act="tab" data-k="batch">Set up this week’s batch</button></div></div>`;
  const n = addedOn(t), done = n >= N, wk = batchRecs(b.id).length, per = b.pb === 'per' ? 'Both playbooks' : PB[b.pb].name;
  return `<div class="card batchc ${done ? 'ok' : ''}"><div class="row"><div class="grow"><b>Today’s ${N} · ${esc(b.name)}</b><span class="d">${esc(b.persona)}${b.industry ? ' · ' + esc(b.industry) : ''} · ${esc(per)} · ${wk} added this week</span></div><span class="chip">${n} of ${N}</span></div>${bar(n, N, done)}
 <p class="d" style="margin:8px 0 0"><b>In your Sheet:</b> ${esc(b.filter || 'Batch is “' + b.name + '” and Added is No')}. Take the next ${N}, copy the rows with the header row, then paste them in.</p>
 <div class="row" style="margin-top:8px"><button class="b p" data-act="tab" data-k="batch">${done ? 'Add more' : 'Paste today’s ' + N}</button></div></div>`;
}
function bpreviewHTML() {
  const P_ = bprep();
  if (!ui.paste.trim()) return '<p class="d">Paste your rows here. Include the header row.</p>';
  if (P_.n < 1) return '<div class="notice">Paste the header row plus at least one contact row.</div>';
  const has = f => P_.map.includes(f), okN = P_.items.filter(i => i.st === 'ok'), cnt = s => P_.items.filter(i => i.st === s).length;
  let h = '';
  if (!has('name') && !(has('first') || has('last'))) h += '<div class="notice">Map a Name (or First and Last name) column below.</div>';
  h += `<div class="chips" style="margin:6px 0"><span class="chip on">${okN.length} ready</span>${cnt('dup') ? `<span class="chip">${cnt('dup')} already added</span>` : ''}${cnt('blocked') ? `<span class="chip">${cnt('blocked')} skipped (dead or do not contact)</span>` : ''}${cnt('bad') ? `<span class="chip">${cnt('bad')} no name</span>` : ''}</div>`;
  if (P_.capped) h += '<div class="notice">Only the first 300 rows are read. A batch is meant to be about ' + (batchN()) + ' a day.</div>';
  else if (okN.length > batchN() * 2) h += `<div class="notice">That is ${okN.length} contacts, well over today’s ${batchN()}. Fine if you are catching up, otherwise paste fewer.</div>`;
  h += `<details class="more" ${okN.length && !ui.bmapOpen ? '' : 'open'}><summary>Column mapping (remembered for next time)</summary><div class="mbody"><div class="form">${P_.headers.map((hd, i) => `<div><label class="l">${esc(hd || 'Column ' + (i + 1))}</label><select data-act="bmap" data-h="${esc(bnorm(hd))}"><option value="">Ignore</option>${BFIELDS.map(f => `<option value="${f[0]}" ${P_.map[i] === f[0] ? 'selected' : ''}>${f[1]}</option>`).join('')}</select></div>`).join('')}</div></div></details>`;
  if (P_.items.length) h += `<div class="tw"><table class="lt"><thead><tr><th>Row</th><th>Name</th><th>Business</th><th>Where</th><th>Email</th><th></th></tr></thead><tbody>${P_.items.slice(0, 20).map(i => `<tr><td>${i.ri}</td><td>${esc(i.c.name || '—')}</td><td>${esc(i.c.biz || '')}</td><td>${i.kind === 'refer' ? 'Network' : esc(PB[i.pb].name.split(' ')[0])}</td><td>${i.mail === 'ok' ? 'Can email' : i.mail === 'no' ? 'LinkedIn only' : '—'}</td><td>${i.st === 'ok' ? '✔' : '<span class="d">' + esc(i.why) + '</span>'}</td></tr>`).join('')}</tbody></table></div>${P_.items.length > 20 ? `<p class="d">Showing 20 of ${P_.items.length}.</p>` : ''}`;
  return h;
}
function vBatch() {
  const st = batchState(), b = S.batch.cur, N = batchN(), t = today(), hist = S.batch.hist;
  let h = `<p class="sub" style="margin-top:12px">Your master list lives in your Google Sheet. Each week you run one themed <b>batch</b>, and each day you paste that day’s ${S.settings.dailyN || 15} contacts in here. Only the contacts you paste ever reach this app.</p>`;
  if (st === 'live' && !ui.bedit) {
    const recs = batchRecs(b.id), s = bstats(recs), n = addedOn(t), wkT = (S.settings.dailyN || 15) * 5;
    h += `<div class="card batchc"><div class="row"><div class="grow"><h2 style="margin:0">${esc(b.name)}</h2><span class="d">${fmt(b.start)} to ${fmt(addD(b.start, 6))} · ${esc(b.persona)}${b.industry ? ' · ' + esc(b.industry) : ''} · ${b.pb === 'per' ? 'Both playbooks' : esc(PB[b.pb].name)}</span></div><button class="b" data-act="batchedit" data-k="1">Edit</button><button class="b x" data-act="batchend">End batch</button></div>
 <p class="d" style="margin:8px 0 0"><b>Sheet filter:</b> ${esc(b.filter || 'Batch is “' + b.name + '” and Added is No')}</p>
 <div class="row" style="margin-top:8px"><span class="chip">Today ${n} of ${N}</span><span class="chip">This week ${recs.length} of ${wkT}</span></div>${bar(recs.length, wkT, recs.length >= wkT)}</div>`;
  } else if (st === 'live' && ui.bedit) h += `<h2>Edit ${esc(b.name)}</h2>` + bform(b, false);
  else h += `<h2>${st === 'ended' ? esc(b.name) + ' has ended. Start the next batch' : 'Start your first batch'}</h2>` + bform(null, true);
  h += rotHTML();
  h += `<h2>Add today’s ${N} <small>paste from your Sheet</small></h2>`;
  if (st !== 'live') h += '<div class="notice">Start this week’s batch first, then paste contacts into it.</div>';
  else {
    h += `<ol class="d" style="margin:0 0 8px;padding-left:18px"><li>In your Sheet, filter <b>${esc(b.filter || 'Batch is “' + b.name + '” and Added is No')}</b>.</li><li>Select the header row and the next ${N} rows, and copy.</li><li>Paste below, check the preview, and press Import.</li><li>Back in the Sheet, set <b>Added = Yes</b> for those rows.</li></ol>
 <textarea id="bpaste" aria-label="Paste rows from your Sheet" placeholder="Paste rows from Google Sheets here (header row first)…" style="min-height:120px">${esc(ui.paste)}</textarea><div id="bpv">${bpreviewHTML()}</div>
 <div class="row" style="margin-top:8px"><button class="b p" data-act="bimport">Import</button><button class="b" data-act="bclear">Clear</button></div>`;
  }
  const r = ui.bres;
  if (r) h += `<div class="card batchc ok" style="margin-top:12px"><b>Imported ${r.sell + r.refer} contact${r.sell + r.refer === 1 ? '' : 's'}</b><span class="d">${r.sell} to Pipeline${r.refer ? ', ' + r.refer + ' to Network' : ''}${r.dup ? ' · ' + r.dup + ' skipped as already added' : ''}${r.blocked ? ' · ' + r.blocked + ' skipped (dead or do not contact)' : ''}${r.bad ? ' · ' + r.bad + ' without a name' : ''}.</span>${r.ids.length ? `<p style="margin:8px 0 4px"><b>Now in your Sheet:</b> set <b>Added = Yes</b> for these ${r.ids.length} IDs.</p><div class="row"><button class="b" data-act="bcopyids">Copy the IDs</button></div>` : '<p class="d" style="margin:8px 0 0">These rows had no ID column, so mark them Added = Yes by name.</p>'}</div>`;
  /* results */
  const sell = S.prospects.filter(p => p.bid), refs = S.partners.filter(p => p.bid), all = sell.concat(refs);
  h += `<h2>Batch results</h2>`;
  if (!all.length && !hist.length) h += '<div class="card d">Results appear here once you have added your first contacts.</div>';
  else {
    const row = (name, list, extra) => { const s = bstats(list); return `<tr><td>${esc(name)}${extra || ''}</td><td>${s.added}</td><td>${s.contacted}</td><td>${s.replied}</td><td>${s.calls}</td><td>${s.won}</td></tr>`; };
    const head = '<thead><tr><th></th><th>Added</th><th>Contacted</th><th>Replied</th><th>Calls</th><th>Won</th></tr></thead>';
    const bs = (S.batch.cur ? [S.batch.cur] : []).concat(hist.slice().reverse());
    h += `<div class="card"><b>By batch</b><div class="tw"><table class="lt">${head}<tbody>${bs.map(x => row(x.name, batchRecs(x.id), x === S.batch.cur ? ' <span class="pill">Current</span>' : '')).join('')}</tbody></table></div></div>`;
    const grp = f => { const m = {}; all.forEach(p => { const k = f(p) || 'Not set'; (m[k] = m[k] || []).push(p); }); return Object.entries(m).sort((a, c) => c[1].length - a[1].length); };
    h += `<div class="cols"><div class="card"><b>By persona</b><div class="tw"><table class="lt">${head}<tbody>${grp(p => p.persona).map(([k, l]) => row(k, l)).join('')}</tbody></table></div></div><div class="card"><b>By industry</b><div class="tw"><table class="lt">${head}<tbody>${grp(p => p.industry).slice(0, 12).map(([k, l]) => row(k, l)).join('')}</tbody></table></div></div></div>`;
    const lh = { total: Object.keys(S.batch.seen).length, untouched: sell.filter(p => !p.touches && p.stage === 'Discovered').length, dnc: sell.filter(p => p.dnc).length };
    h += `<div class="card"><b>List health</b><div class="chips"><span class="chip">${lh.total} contacts pulled in so far</span><span class="chip">${lh.untouched} not yet touched</span><span class="chip">${lh.dnc} do not contact</span></div><p class="d" style="margin:6px 0 0">Mark dead or do-not-contact people in your Sheet too, so they never come up in a batch again.</p></div>`;
  }
  /* setup */
  h += `<h2>Sheet setup and settings</h2><details class="more"><summary>Columns to add to your master Sheet</summary><div class="mbody"><p class="d">Row 1 of your Sheet should have these headings. Only ID, Name (or First and Last) and a way to reach them are essential; the rest make batches and reporting work.</p><p><code>${SHEET_HEAD.join(' · ')}</code></p><div class="row"><button class="b" data-act="copyheads">Copy the header row</button></div>
 <ul class="d"><li><b>ID</b>: a unique number per row. It stops the same person being added twice.</li><li><b>Added</b>: Yes or No. Filter to No each day.</li><li><b>Playbook</b>: OptimAI or Nudge (blank uses the batch default).</li><li><b>Track</b>: Sell or Refer. Refer sends them to Network as a stakeholder or introducer.</li><li><b>Email type</b>: type “published” only for a business address the person publishes for their role. Anything else is treated as LinkedIn only.</li><li><b>Status</b>: Dead or Do not contact rows are skipped on import.</li></ul></div></details>
 <div class="card"><div class="form"><div><label class="l" for="s_n">Contacts per day</label><input id="s_n" type="number" min="1" max="50" inputmode="numeric" data-act="bset" data-f="dailyN" value="${S.settings.dailyN || 15}"></div><div><label class="l" for="s_l">Contacts per day in Lite mode</label><input id="s_l" type="number" min="1" max="50" inputmode="numeric" data-act="bset" data-f="liteN" value="${S.settings.liteN || 5}"></div></div>
 <label class="chk" style="margin-top:8px"><input type="checkbox" data-act="bminimal" ${S.settings.minimal ? 'checked' : ''}><span class="t"><b>Keep email and phone out of this app</b><span class="d">Imports skip those two columns. Name, business, role and LinkedIn still come in. Copy the email from your Sheet when you send.</span></span></label>
 <p class="d" style="margin:8px 0 0">Privacy: this app is not connected to your Sheet. It only holds the rows you paste. Keep the master Sheet private, and keep the app’s password on.</p></div>`;
  return h;
}
function bimport() {
  const t = today(), b = S.batch.cur;
  if (batchState() !== 'live') { toast('Start this week’s batch first'); return false; }
  const P_ = bprep(), ok = P_.items.filter(i => i.st === 'ok');
  if (!ok.length) { toast('Nothing new to import'); return false; }
  S.settings.map = Object.assign({}, S.settings.map); P_.headers.forEach((hd, i) => { S.settings.map[bnorm(hd)] = P_.map[i]; });
  const minimal = !!S.settings.minimal, ids = [], res = { sell: 0, refer: 0, dup: P_.items.filter(i => i.st === 'dup').length, blocked: P_.items.filter(i => i.st === 'blocked').length, bad: P_.items.filter(i => i.st === 'bad').length, ids };
  const perPb = {};
  ok.forEach(i => {
    const c = i.c, email = minimal ? '' : c.email || '', phone = minimal ? '' : c.phone || '', li = c.li || '';
    const base = { id: uid(), name: c.name, biz: c.biz || '', role: c.role || '', persona: c.persona || '', industry: c.industry || '', city: c.city || '', sid: c.id || '', bid: b.id, email, phone, li, created: t };
    if (c.id) { S.batch.seen[c.id] = t; ids.push(c.id); }
    if (i.kind === 'refer') {
      S.partners.unshift(Object.assign(base, { type: /creative|designer|director/i.test(c.persona + ' ' + c.role) ? 'Introducer' : 'Other stakeholder', pb: i.pb, next: '', sent: 0, rec: 0, last: '', note: c.notes || '' }));
      res.refer++;
    } else {
      const P = PB[i.pb], ch = !li && i.mail === 'ok' ? 'Email' : 'LinkedIn';
      const p = Object.assign(base, { pb: i.pb, seg: c.industry || c.persona || P.segs[P.segs.length - 1], src: c.source || ('List: ' + b.name), sig: '', score: '', ch, basis: i.mail === 'ok' ? 'Role address published' : BASIS[0], mail: i.mail, stage: 'Discovered', touches: 0, next: t, note: c.notes || '', hist: [{ stage: 'Discovered', date: t }] });
      S.prospects.unshift(p); perPb[i.pb] = (perPb[i.pb] || 0) + 1; res.sell++;
    }
  });
  Object.keys(perPb).forEach(k => bump('res', perPb[k], t, k));
  if (addedOn(t) >= batchN()) day(t).c[xk('load')] = true;
  ui.bres = res; ui.paste = ''; ui.pmap = {};
  toast('Imported ' + (res.sell + res.refer) + ' contacts');
}

/* ---------- DAY BLOCKS + 90-DAY LINKEDIN CHALLENGE ---------- */
const LICH = window.LICH || { phases: [], days: [], profile: [], wild: [], boost: {}, extras: [] };
const BLK = { prep: ['Load & Qualify', 30, 'Today’s 15 loaded, checked and qualified'], core: ['Core Outreach', 60, 'The daily outreach work for each playbook'], stretch: ['Stretch', 60, 'Extra work for a 120-minute day'], li: ['LinkedIn Challenge', 30, 'One challenge task and one booster'], wrap: ['Wrap-up', 15, 'Tick, update and plan'] };
const LI_MIN = 20, LIB_MIN = 10, DAY_TOTAL = 135, LI_START = '2026-11-02';
const PREP = [
  ['load', 'Load today’s 15', 15, ''],
  ['qual', 'Research and qualify the 15', 15, 'Open each person’s LinkedIn profile or website. Confirm the person, role and business are real and current. Record one real signal each. Mark dead or do-not-contact people in the Sheet and here. Set Email type to “published” only where the address is published for their role.']
];
const WRAP = [
  ['upd', 'Update prospects and stages', 5, 'Open Pipeline. For everyone you touched today, log the touch, move the stage and set the next action date.'],
  ['sheet', 'Close the loop in your Sheet', 5, 'Set Added = Yes for today’s 15, add the date, and mark any Dead or Do not contact rows.'],
  ['plan', 'Tick the day and set tomorrow', 5, 'Check every box you finished today is ticked and the counters are right. Write tomorrow’s three actions at the bottom of Today.']
];
const SHARED_XP = { prep: 4, wrap: 3, li: 12, lib: 5, ex: 3 }, PERFECT_BONUS = 25;
const xk = id => 'x:' + id;
const xOn = (date, id) => { const d = S.days[date]; return !!(d && d.c[xk(id)]); };
const sumX = (date, list) => list.reduce((a, c) => a + (xOn(date, c[0]) ? c[2] : 0), 0);
const liMins = date => (xOn(date, 'li') ? LI_MIN : 0) + (xOn(date, 'lib') ? LIB_MIN : 0);
const stretchMins = (date, pb) => { const d = S.days[date]; return d ? PB[pb].extra.reduce((a, c) => a + (d.c[ck(pb, c[0])] ? c[2] : 0), 0) : 0; };
const dayMins = (date, pb) => sumX(date, PREP) + coreMins(date, pb) + liMins(date) + sumX(date, WRAP);
const perfectDay = date => PREP.every(c => xOn(date, c[0])) && PBS.some(pb => coreDone(date, pb)) && xOn(date, 'li') && xOn(date, 'lib') && WRAP.every(c => xOn(date, c[0]));
function sharedXP(date) {
  let x = 0; PREP.forEach(c => { if (xOn(date, c[0])) x += SHARED_XP.prep; }); WRAP.forEach(c => { if (xOn(date, c[0])) x += SHARED_XP.wrap; });
  if (xOn(date, 'li')) x += SHARED_XP.li; if (xOn(date, 'lib')) x += SHARED_XP.lib; ['ex1', 'ex2'].forEach(k => { if (xOn(date, k)) x += SHARED_XP.ex; });
  if (perfectDay(date)) x += PERFECT_BONUS; return x;
}
const wkIdx = d => Math.max(0, Math.floor(daysBetween(LI_START, d) / 7));
/* challenge progress */
const liTotal = () => LICH.days.length;
const liDoneCount = () => Object.keys(S.li.done).length;
function liNext() { for (let n = 1; n <= liTotal(); n++) if (!S.li.done[n] && !S.li.skip[n]) return n; return 0; }
function liDayOn(date) { for (const n in S.li.done) if (S.li.done[n] === date) return +n; return 0; }
const liProfNext = () => LICH.profile.find(x => !S.li.prof[x.id]) || null;
function liWildItem(id) {
  if (id && id.startsWith('p:')) { const p = LICH.profile.find(x => x.id === id.slice(2)); if (p) return { kind: 'profile', id, prof: p.id, t: 'Profile: ' + p.t, spec: p.spec, s: p.s.map((x, i) => [String(i + 1), x]), tip: p.best, f: p.idea }; }
  const w = LICH.wild.find(x => x.id === id); return w ? { kind: 'wild', id: w.id, t: w.t, s: w.s.map((x, i) => [String(i + 1), x]), tip: w.tip, links: w.links } : null;
}
function liWild(date) { const p = liProfNext(); if (p) return liWildItem('p:' + p.id); return LICH.wild.length ? liWildItem(LICH.wild[wkIdx(date) % LICH.wild.length].id) : null; }
function liToday(date) {
  const w = dow(date); if (w === 0 || w === 6) return null;
  const on = liDayOn(date), rt = today();
  if (on) return { kind: 'day', n: on };
  if (S.li.wlog[date]) return liWildItem(S.li.wlog[date]);
  if (date < rt) return null;
  if (w === 3) return liWild(date);
  const n = liNext(); return n ? { kind: 'day', n } : liWild(date);
}
function liBoost(date) { const a = LICH.boost[dow(date)]; return a ? a[wkIdx(date) % a.length] : null; }
function liExtras(date) { const L = LICH.extras.length, di = Math.max(0, daysBetween(LI_START, date)); return L ? [LICH.extras[(di * 2) % L], LICH.extras[(di * 2 + 1) % L]] : []; }
function liSet(n, date, on) {
  if (on) { S.li.done[n] = date; delete S.li.skip[n]; } else if (S.li.done[n]) delete S.li.done[n];
}
function liTick(date, on, n, prof, wid) {
  if (n) liSet(n, date, on);
  else if (wid) { if (on) S.li.wlog[date] = wid; else delete S.li.wlog[date]; if (prof) { if (on) S.li.prof[prof] = true; else delete S.li.prof[prof]; } }
}
const LI_TO = { content: ['Ready-to-post', 'content', 'ready'], pipe: ['Pipeline', 'pipe', ''], scripts: ['Scripts', 'scripts', 'LinkedIn'], progress: ['Progress', 'progress', ''], find: ['Find people', 'find', 'LinkedIn people'], batch: ['Today’s batch', 'batch', ''], prompts: ['AI prompts', 'prompts', ''] };
const liBtn = to => { const x = LI_TO[to]; return x ? `<button class="b sm" data-act="lgo" data-to="${x[1]}" data-g="${esc(x[2])}">${esc(x[0])} →</button>` : ''; };
function liGoalLinks(D) {
  const m = { 'Thought Leadership': ['content', 'prompts'], Showcasing: ['content', 'prompts'], Connections: ['find', 'batch'], 'Reaching Out': ['scripts', 'pipe'], 'New Business': ['scripts', 'pipe'], Analytics: ['progress'], Cleanup: ['pipe'], Engagement: ['pipe'] };
  const out = []; D.g.forEach(g => (m[g[0]] || []).forEach(k => { if (!out.includes(k)) out.push(k); })); return out.slice(0, 3).map(liBtn).join('');
}
function stepsHTML(steps) {
  let h = '', open = false;
  steps.forEach(s => { if (s[0] === '#') { if (open) h += '</ol>'; open = false; h += `<h5>Task: ${esc(s[1])}</h5>`; } else { if (!open) { h += '<ol>'; open = true; } h += `<li>${esc(s[1])}</li>`; } });
  return h + (open ? '</ol>' : '');
}
function liDetailBody(D) {
  const none = !D.p || /^none needed/i.test(D.p);
  return D.g.map(g => `<p><b>${esc(g[0])}.</b> ${esc(g[1])}</p>`).join('') + `<h5>Why this works</h5><p>${esc(D.w)}</p><h5>How to do it</h5>${stepsHTML(D.s)}<h5>Quick tip</h5><p class="tip">${esc(D.tip)}</p><h5>Go further</h5><p>${esc(D.f)}</p><h5>AI prompt</h5>` + (none ? `<p class="d">${esc(D.p || 'None needed today.')}</p>` : `<pre class="prmt">${esc(D.p)}</pre><button class="b sm" data-act="lcopy" data-n="${D.n}">Copy prompt</button>`);
}
const xRow = (t, c, dis, desc, more) => `<div class="card chkrow ${xOn(t, c[0]) ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="xchk" data-k="${c[0]}" data-date="${t}" ${xOn(t, c[0]) ? 'checked' : ''} ${dis}><span class="t"><b>${esc(c[1])}</b><span class="mins">${c[2]} min</span><span class="d">${gl(desc !== undefined ? desc : c[3])}</span></span></label>${more || ''}</div>`;
function loadDesc() {
  const b = S.batch.cur, N = batchN();
  if (batchState() !== 'live') return `Set this week’s batch on the Batch page, then paste today’s ${N} from your Sheet and press Import.`;
  return `In your Sheet, filter ${b.filter || 'Batch is “' + b.name + '” and Added is No'}. Copy the header row and the next ${N} contacts, paste them on the Batch page and press Import. Then set Added = Yes in the Sheet. This ticks itself when all ${N} are in.`;
}
function prepHTML(t, dis) {
  const pb = S.settings.pb, det = detailHTML(pb, pb === 'optimai' ? 'disc' : 'res'), isT = t === today();
  let h = `<h2>${BLK.prep[0]} <small>${BLK.prep[1]} min · Stream 1: people already in your Sheet</small></h2>` + bar(sumX(t, PREP), 30, sumX(t, PREP) >= 30);
  if (isT) h += batchCard(t);
  h += xRow(t, PREP[0], dis, loadDesc(), `<div class="lnks"><button class="b sm p" data-act="tab" data-k="batch">Open Batch →</button></div>`);
  h += xRow(t, PREP[1], dis, undefined, det + `<div class="lnks"><button class="b sm" data-act="lgo" data-to="pipe" data-g="">Pipeline →</button></div>`);
  return h;
}
function wrapHTML(t, dis) {
  return `<h2>${BLK.wrap[0]} <small>${BLK.wrap[1]} min · ${esc(BLK.wrap[2])}</small></h2>` + bar(sumX(t, WRAP), 15, sumX(t, WRAP) >= 15) + WRAP.map((c, i) => xRow(t, c, dis, undefined, i === 0 ? `<div class="lnks"><button class="b sm" data-act="lgo" data-to="pipe" data-g="">Open Pipeline →</button></div>` : i === 1 ? `<div class="lnks"><button class="b sm" data-act="lgo" data-to="batch" data-g="">Batch page →</button></div>` : '')).join('');
}
function liMainRow(t, li, dis, lite) {
  const on = xOn(t, 'li');
  if (li.kind === 'day') {
    const D = LICH.days[li.n - 1];
    return `<div class="card chkrow ${on ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="xchk" data-k="li" data-n="${D.n}" data-date="${t}" ${on ? 'checked' : ''} ${dis}><span class="t"><b>Day ${D.n} of ${liTotal()} · ${esc(D.t)}</b><span class="mins">${LI_MIN} min</span><span class="d">${esc(D.ph)} · Week ${D.wk} · ${esc(D.g.map(g => g[0]).join(', '))}. ${esc(D.g[0] ? D.g[0][1] : '')}</span></span></label><details class="more"><summary>More detail</summary><div class="mbody">${liDetailBody(D)}</div></details><div class="lnks">${liGoalLinks(D)}${on ? '' : `<button class="b sm x" data-act="liskip" data-n="${D.n}">Skip this day</button>`}<button class="b sm" data-act="tab" data-k="challenge">All ${liTotal()} days</button></div></div>`;
  }
  const D = { n: 0, g: [], w: li.kind === 'profile' ? 'A strong profile makes every post, comment and message work harder.' : 'A flexible midweek slot that keeps your content moving and your network relevant.', s: li.s, tip: li.tip || '', f: li.f || '', p: 'None needed today.' };
  const body = `<p class="d">${esc(li.spec || '')}</p><h5>How to do it</h5>${stepsHTML(li.s)}<h5>Quick tip</h5><p class="tip">${esc(li.tip || '')}</p>${li.f ? `<h5>Idea</h5><p>${esc(li.f)}</p>` : ''}`;
  const lks = (li.links || []).map(liBtn).join('') || (li.kind === 'profile' ? '' : '');
  return `<div class="card chkrow ${on ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="xchk" data-k="li" data-wid="${esc(li.id)}" data-prof="${esc(li.prof || '')}" data-date="${t}" ${on ? 'checked' : ''} ${dis}><span class="t"><b>Wednesday wildcard · ${esc(li.t)}</b><span class="mins">${LI_MIN} min</span><span class="d">${li.kind === 'profile' ? 'Work through your profile checklist, one section at a time.' : 'No challenge day on Wednesdays. Use the slot to repurpose, schedule or tidy.'}</span></span></label><details class="more"><summary>More detail</summary><div class="mbody">${body}</div></details><div class="lnks">${lks}<button class="b sm" data-act="tab" data-k="challenge">Challenge page</button></div></div>`;
}
function liBoostRows(t, dis, lite) {
  const bo = liBoost(t), ex = liExtras(t); let h = '';
  if (bo) h += `<div class="card chkrow ${xOn(t, 'lib') ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="xchk" data-k="lib" data-date="${t}" ${xOn(t, 'lib') ? 'checked' : ''} ${dis}><span class="t"><b>Booster · ${esc(bo.t)}</b><span class="mins">${LIB_MIN} min</span><span class="d">${esc(bo.d)}</span></span></label><div class="lnks">${liBtn(bo.to)}</div></div>`;
  if (!lite && ex.length) h += `<h4>Optional extras <small class="d" style="display:inline">+10 min each, not counted in the 30</small></h4>` + ex.map((e, i) => `<div class="card chkrow ${xOn(t, 'ex' + (i + 1)) ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="xchk" data-k="ex${i + 1}" data-date="${t}" ${xOn(t, 'ex' + (i + 1)) ? 'checked' : ''} ${dis}><span class="t"><b>${esc(e.t)}</b><span class="mins">optional</span><span class="d">${esc(e.d)}</span></span></label><div class="lnks">${liBtn(e.to)}</div></div>`).join('');
  return h;
}
function liBlockHTML(t, dis, lite) {
  const w = dow(t); if (w === 0 || w === 6) return '';
  const li = liToday(t);
  let h = `<h2>${BLK.li[0]} <small>${BLK.li[1]} min${lite ? ' · optional in Lite' : ''}</small></h2>` + bar(liMins(t), 30, liMins(t) >= 30);
  h += li ? liMainRow(t, li, dis, lite) : `<div class="card d">${liNext() ? 'No challenge task was ticked on this day.' : 'Challenge complete. Start a new cycle from the Challenge page.'}</div>`;
  return h + liBoostRows(t, dis, lite);
}
function contactQueue(pb) {
  return S.prospects.filter(p => p.pb === pb && !p.dnc && !p.touches && p.stage === 'Discovered').sort((a, b) => (a.created || '') < (b.created || '') ? -1 : 1);
}
function contactQueueHTML(t, pb, dis) {
  const q = contactQueue(pb), rt = today(), N = batchN();
  const tag = p => p.bid ? (p.created === rt ? '<span class="pill ok">Today’s 15</span>' : '<span class="pill">Earlier batch</span>') : '<span class="pill warn">Stream 2 prospect</span>';
  const how = p => { const em = p.ch === 'Email' && p.email && p.mail !== 'no'; return em ? 'Email' : 'LinkedIn'; };
  let h = `<div class="card batchc"><b>Who to contact now <span class="d" style="display:inline">· ${q.length} not yet contacted</span></b><p class="d" style="margin:2px 0 8px">Stream 1 is the people you loaded from your Sheet. Stream 2 is the people you found yourself. Open their LinkedIn or email, send the message from a script, then press Log touch. That moves them to Contacted and counts the outreach.</p>`;
  if (!q.length) return h + `<span class="d">Nobody waiting. Load today’s ${N} in Load & Qualify, or add prospects you find in Pipeline.</span></div>`;
  h += q.slice(0, 20).map(p => { const hw = how(p); return `<div class="row sm"><div class="grow">${tag(p)} <b>${esc(p.name)}</b><span class="d">${esc(p.biz)}${p.role ? ' · ' + esc(p.role) : ''} · send by <b>${hw}</b></span>${contactLine(p)}</div><button class="b sm" data-act="lgo" data-pb="${pb}" data-to="scripts" data-g="${hw}">${hw} script →</button>${dis ? '' : `<button class="b p sm" data-act="touch" data-id="${p.id}">Log touch</button>`}</div>`; }).join('');
  if (q.length > 20) h += `<span class="d">and ${q.length - 20} more in Pipeline.</span>`;
  return h + `</div>`;
}
function dayPlanHTML(t) {
  const row = (label, a, b, chip) => `<button class="bkrow" data-act="tab" data-k="today"><span class="bkn">${label}${chip || ''}</span><span class="bkb"><i style="width:${Math.min(100, Math.round(a / b * 100))}%"></i></span><span class="bkm">${a}/${b}</span></button>`;
  const per = (fn, tot) => PBS.map(pb => row('', fn(pb), tot, pbChip(pb))).join('');
  const best = Math.max(...PBS.map(pb => dayMins(t, pb))), lt = lite();
  return `<div class="card dayplan"><div class="row"><div class="grow"><b>Your day in blocks</b><span class="d">${DAY_TOTAL} minutes, or ${DAY_TOTAL + 60} with Stretch on a 120-minute day</span></div><span class="chip">${best} of ${DAY_TOTAL} min</span></div>
 <div class="bkh">${BLK.prep[0]} <span class="d">${BLK.prep[1]} min · Today’s ${batchN()}</span></div>${row('', sumX(t, PREP), 30)}
 <div class="bkh">${BLK.core[0]} <span class="d">${BLK.core[1]} min</span></div>${per(pb => coreMins(t, pb), 60)}
 <div class="bkh">${BLK.stretch[0]} <span class="d">up to ${BLK.stretch[1]} min · 120-minute day</span></div>${per(pb => Math.min(60, stretchMins(t, pb)), 60)}
 <div class="bkh">${BLK.li[0]} <span class="d">${BLK.li[1]} min · ${liNext() ? 'Day ' + liNext() + ' of ' + liTotal() : 'complete'}</span></div>${row('', liMins(t), 30)}
 <div class="bkh">${BLK.wrap[0]} <span class="d">${BLK.wrap[1]} min</span></div>${row('', sumX(t, WRAP), 15)}</div>`;
}
function liMini(t) {
  const n = liNext(), D = n ? LICH.days[n - 1] : null;
  return `<div class="card batchc"><div class="row"><div class="grow"><b>LinkedIn Challenge · ${n ? 'Day ' + n + ' of ' + liTotal() : 'complete'}</b><span class="d">${D ? esc(D.t) : 'All days done'} · optional in Lite · ${liDoneCount()} done</span></div><button class="b p" data-act="tab" data-k="${'today'}">Open today</button></div></div>`;
}
function vChallenge() {
  const n = liNext(), total = liTotal(), dn = liDoneCount(), pct = Math.round(dn / total * 100), cur = n ? LICH.days[n - 1] : null, t = today();
  let h = `<p class="sub" style="margin-top:12px">A 90-day LinkedIn plan: one clear task on Monday, Tuesday, Thursday and Friday across 23 weeks, plus a Wednesday wildcard and a daily booster. Miss a day and you pick up with the next one, nothing piles up.</p>`;
  h += `<div class="card hero"><div class="ring" style="--p:${pct}"><span>${pct}%</span></div><div class="txt"><b>${dn} of ${total} days done</b><span class="d">${cur ? `Next up: Day ${cur.n}, ${esc(cur.t)} (${esc(cur.ph)}, week ${cur.wk})` : 'You have finished the challenge.'}</span><div class="chips"><span class="chip">${LICH.days.filter(d => S.li.skip[d.n]).length} skipped</span><span class="chip">${LICH.profile.filter(p => S.li.prof[p.id]).length} of ${LICH.profile.length} profile steps</span></div></div></div>`;
  if (cur) h += `<h2>Next up</h2><div class="card"><b>Day ${cur.n} · ${esc(cur.t)}</b><span class="d">${esc(cur.ph)} · Week ${cur.wk} · ${esc(cur.wd)}</span><div class="mbody">${liDetailBody(cur)}</div><div class="row" style="margin-top:8px"><button class="b p" data-act="lidone" data-n="${cur.n}">Mark done today</button><button class="b x" data-act="liskip" data-n="${cur.n}">Skip this day</button></div></div>`;
  h += `<h2>Perfect your profile first <small>${LICH.profile.filter(p => S.li.prof[p.id]).length} of ${LICH.profile.length}</small></h2><p class="d" style="margin:0 0 8px">About 90 minutes in total. Your Wednesday wildcard works through these one a week, or tick them off as you go.</p>`;
  h += LICH.profile.map(p => `<div class="card chkrow ${S.li.prof[p.id] ? 'done' : ''}"><label class="chk"><input type="checkbox" data-act="lprof" data-id="${p.id}" ${S.li.prof[p.id] ? 'checked' : ''}><span class="t"><b>${esc(p.t)}</b><span class="d">${esc(p.spec)}</span></span></label><details class="more"><summary>More detail</summary><div class="mbody"><ol>${p.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h5>Best practice</h5><p>${esc(p.best)}</p><h5>Idea</h5><p>${esc(p.idea)}</p></div></details></div>`).join('');
  h += `<h2>All ${total} days</h2>`;
  LICH.phases.forEach(ph => {
    const ds = LICH.days.filter(d => d.n >= ph.from && d.n <= ph.to), done = ds.filter(d => S.li.done[d.n]).length, open = cur && cur.n >= ph.from && cur.n <= ph.to;
    h += `<details class="card" ${open ? 'open' : ''}><summary>${esc(ph.name)} · ${esc(ph.weeks)} · ${done} of ${ds.length} done</summary><p class="d" style="margin:6px 0">${esc(ph.text)}</p>` + ds.map(d => {
      const dn2 = S.li.done[d.n], sk = S.li.skip[d.n], st = dn2 ? '✔' : sk ? '↷' : (cur && cur.n === d.n ? '▶' : '○');
      return `<details class="more"><summary>${st} Day ${d.n} · Wk ${d.wk} ${esc(d.wd)} · ${esc(d.t)}${dn2 ? ' <span class="d" style="display:inline">(' + fmt(dn2) + ')</span>' : ''}</summary><div class="mbody">${liDetailBody(d)}<div class="row" style="margin-top:8px">${dn2 ? `<button class="b" data-act="liundo" data-n="${d.n}">Undo done</button>` : `<button class="b p" data-act="lidone" data-n="${d.n}">Mark done today</button>`}${sk ? `<button class="b" data-act="liunskip" data-n="${d.n}">Unskip</button>` : dn2 ? '' : `<button class="b x" data-act="liskip" data-n="${d.n}">Skip</button>`}</div></div></details>`;
    }).join('') + `</details>`;
  });
  h += `<h2>Boosters and wildcards <small>the dynamic part</small></h2><p class="d" style="margin:0 0 8px">Every weekday adds a 10-minute booster to the challenge task, and two optional extras. They rotate weekly so the work stays fresh.</p>`;
  const WD = { 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday' };
  h += `<div class="cols">` + [1, 2, 3, 4, 5].map(k => `<div class="card"><b>${WD[k]} boosters</b><ul class="plain" style="margin:6px 0 0">${(LICH.boost[k] || []).map(b => `<li><b>${esc(b.t)}.</b> <span class="d" style="display:inline">${esc(b.d)}</span></li>`).join('')}</ul></div>`).join('') + `<div class="card"><b>Optional extras</b><ul class="plain" style="margin:6px 0 0">${LICH.extras.map(b => `<li><b>${esc(b.t)}.</b> <span class="d" style="display:inline">${esc(b.d)}</span></li>`).join('')}</ul></div><div class="card"><b>Wednesday wildcards (after the profile)</b><ul class="plain" style="margin:6px 0 0">${LICH.wild.map(b => `<li><b>${esc(b.t)}.</b></li>`).join('')}</ul></div></div>`;
  return h;
}
const xDays = id => Object.keys(S.days).filter(d => xOn(d, id)).length;
const batchN0 = () => S.settings.dailyN || 15;
function batchDay(n) { const m = {}; S.prospects.concat(S.partners).forEach(p => { if (p.bid && p.created) m[p.created] = (m[p.created] || 0) + 1; }); return Object.values(m).some(v => v >= n) ? 1 : 0; }
function batchWeekMax() { const m = {}; S.prospects.concat(S.partners).forEach(p => { if (p.bid) m[p.bid] = (m[p.bid] || 0) + 1; }); return Math.max(0, ...Object.values(m)); }

/* ---------- start ---------- */
evalBadges(true); render(); setStatus('Connecting…'); pull(true);
let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); render(); } }, 60000);
})();
