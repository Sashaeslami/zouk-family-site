/* Zouk Family 2027 application: content, options and the Google Form mapping.
   Everything a non-coder may want to change lives in this file. */

window.ZF_CONFIG = {
  /* false = preview: nothing is sent anywhere. true = answers are posted to the Google Form below,
     so they land in the same responses sheet the dashboard and the attendee login already read. */
  live: true,
  formAction: 'https://docs.google.com/forms/d/e/1FAIpQLSeiEvFg9gfqTiLP_MkoEaMkUYEKHkIqDJEbuq41cssC8M8RoA/formResponse',
  tier: { n: 8, price: 775 },            // the tier that is open right now
  deposit: 250,
  prices: { tue: 100, sun: 100, mon: 100, soloHotel: 150, ownQueen: 175, ownSingle: 75, nearby: -150 },
  /* Google sign-in with autofill for returning people (2026 attendees and people postponed from 2026).
     Only works once the form runs on our own domain. start: the attendee portal's address that sends the
     person to Google and back with their verified email (the same Google sign-in as the dashboard, so
     nothing to set up at Google). endpoint: the portal's lookup, which answers with the signed-in
     person's own basics and nothing else. clientId is only for Google's own pop-up button and stays
     empty. Sign-in is the form's first step and cannot be skipped. "Don't have a Google
     account?" opens a page that points to WhatsApp. */
  // Emails the attendee portal sends. These two only control what the form SAYS; the form does not mention the reminders, so `reminders` stays false.
  mail: { confirm: true, reminders: false },
  signin: { clientId: '', start: 'https://login.zouk.family/api/apply/start', endpoint: 'https://login.zouk.family/api/apply/prefill', portal: 'https://login.zouk.family', confirm: 'https://login.zouk.family/api/apply/confirm' },
  reviewTime: 'a week',
  reviewFast: 'usually in under 48 hours when your info is complete, dance video included',
  links: {
    site: 'https://zouk.family',
    whatsapp: 'https://www.contact.zouk.family/',
    group: 'https://www.public.zouk.family/',
    login: 'https://login.zouk.family/',
    discounts: 'https://forms.gle/yv1MRqRYe24ZYVpZ9',
    terms: 'https://docs.google.com/document/d/1W5TM_PYjepiOmXVp8Bos_tlv98GqvP2Vh4Q4WuksRLM/edit?usp=sharing',
    refund: 'https://www.zouk.family/#refund',
    facebook: 'https://www.facebook.com/profile.php?id=100069642011136',
    instagram: 'https://instagram.com/ZoukFamilyRetreat',
    ceremonyVideo: 'https://youtu.be/31Tu_fpC0yY'
  },
  pay: [
    { v: 'Venmo', handle: '@sashaeslami', icon: 'V', tone: 'aqua' },
    { v: 'Revolut', handle: '@sashaeslami', icon: 'R', tone: 'deep' },
    { v: 'Paypal', label: 'PayPal', handle: 'sasha.eslami@gmail.com', icon: 'P', tone: 'sun' },
    { v: 'Wise', handle: 'sasha.eslami@gmail.com', icon: 'W', tone: 'lime' }
  ]
};

/* Each option: v = short key kept in the draft, t = what people read, g = the exact answer text the Google Form expects. */
window.ZF_OPTIONS = {
  type: [
    { v: 'past', icon: '🏡', t: 'Past member', d: 'You attended one of the past editions.', g: 'Past Member' },
    { v: 'postponed', icon: '⏳', t: 'Postponed registrant', d: 'You were approved and registered for a past edition, paid a deposit or more, asked us to postpone your pass, and we confirmed it.', g: 'Postponed Registrant' },
    { v: 'pre', icon: '✅', t: 'Past / pre-approved', d: 'You personally applied for a past edition and got approved, but never paid a deposit.', g: 'Past/Pre-Approved' },
    { v: 'new', icon: '🌱', t: 'New attendee', d: 'You have never been approved before. Welcome!', g: 'New Attendee' }
  ],
  role: [
    { v: 'Lead', icon: '🧭', t: 'Lead', g: 'Lead' },
    { v: 'Follow', icon: '🌊', t: 'Follow', g: 'Follow' }
  ],
  startYear: ['2026', '2025', '2024', '2023', '2022 or before'],
  opposite: [
    { v: 'a', icon: '🔁', t: 'Very comfortable', d: 'I am well experienced in the opposite role and often dance it (almost 50% of the time).', g: 'I am well experienced in the opposite role as well and I often like to do that (almost 50% of the time)' },
    { v: 'b', icon: '🤏', t: 'I can, a little', d: "I can do the opposite role but don't have a lot of experience, or prefer not to do it a lot.", g: "I can do the opposite role but don't have a lot of experience or prefer not to do it a lot" },
    { v: 'c', icon: '🎯', t: 'One role for me', d: 'I mostly enjoy doing my one role.', g: 'I mostly enjoy doing my one role' }
  ],
  postYear: ['2026', '2025', '2023', '2022', '2021'],
  yesno: [
    { v: 'yes', t: 'Hellz yeah!', g: 'Hellz yeah!' },
    { v: 'no', t: 'Nah, not now', g: 'Nah, not now' }
  ],
  acc: [
    { v: 'ozenPref', icon: '🛖', t: 'Ozen preferred', d: 'The hotel is OK too, if I have to.', g: 'Ozen Preferred, Hotel is ok too, if I have to' },
    { v: 'hotelPref', icon: '🏨', t: 'Hotel preferred', d: 'Ozen is OK too, if I have to.', g: 'Hotel Preferred, Ozen is ok too, if I have to' },
    { v: 'none', icon: '🥳', t: "No preference, I'm easy going", d: 'Put me wherever it works best.', g: "No preference. I'm easy going 🥳" },
    { v: 'hotelOnly', icon: '🔒', t: 'Hotel only', d: 'Otherwise give me a refund.', g: 'Hotel Only - otherwise give me a refund.' },
    { v: 'nearby', icon: '📍', t: 'I live nearby', d: 'Not staying at Ozen or the hotel. Only for long-term (1+ year) residents of the area.', tag: '−$150', g: 'Out of Ozen/Hotel - I live nearby - Only for Long-term (1+ year) residents of the area' }
  ],
  bed: [
    { v: 'share', icon: '🛏️', t: "Correcto, I'll be sharing a bed", d: 'With a friend I choose, or someone you match me with.', tag: 'included', g: "Correcto, I'll be sharing a bed" },
    { v: 'soloHotel', icon: '🏨', t: 'Solo room at the hotel', d: 'A room and queen bed fully to myself.', tag: '+$150', g: "Actually, I'll pay $150 more for a solo room at the hotel" },
    { v: 'soloOzen', icon: '🛖', t: 'Solo room at Ozen', d: 'A room and queen bed fully to myself. Very limited.', tag: '2× the pass', g: "Actually, I'll pay 2x more for a solo room at Ozen" }
  ],
  bedNearby: 'Out of Ozen/Hotel - I live nearby!',
  /* The bed chooser. One pick here fills in the accommodation, bed and Ozen bed answers above (see derive() in app.js). */
  roomOzen: [
    { v: 'ozShare', icon: '🤝', t: 'Shared queen bed', d: 'With a friend you choose, or someone we match you with.', tag: 'included', long: 'Shared queen bed at Ozen' },
    { v: 'ozSingle', icon: '🛌', t: 'My own single bed', d: 'Upstairs in a shared cottage.', tag: '+$75', long: 'My own single bed at Ozen (+$75)' },
    { v: 'ozQueen', icon: '👑', t: 'My own queen bed', d: 'Downstairs in a shared cottage.', tag: '+$175', long: 'My own queen bed at Ozen (+$175)' },
    { v: 'ozSolo', icon: '🚪', t: 'Solo room', d: 'A room and queen bed fully to myself. Very limited.', tag: '2× the pass', long: 'Solo room at Ozen (2× the pass)' }
  ],
  roomHotel: [
    { v: 'hoShare', icon: '🤝', t: 'Shared room', d: 'With a friend you choose, or someone we match you with.', tag: 'included', long: 'Shared room at the hotel' },
    { v: 'hoSolo', icon: '🚪', t: 'Solo room', d: 'A room and queen bed fully to myself.', tag: '+$150', long: 'Solo room at the hotel (+$150)' }
  ],
  roomOther: [
    { v: 'any', icon: '🥳', t: "No preference, I'm easy going", d: 'Shared bed, wherever it works best.', tag: 'included', long: "No preference, I'm easy going" },
    { v: 'nearby', icon: '📍', t: 'I live nearby', d: 'Not staying at Ozen or the hotel. Long-term (1+ year) residents only.', tag: '−$150', long: 'At my own place nearby (−$150)' }
  ],
  placeOther: [
    { v: 'any', icon: '🥳', t: 'No preference', d: 'Pick a bed for each. We place you where it fits best.' },
    { v: 'nearby', icon: '📍', t: 'I live nearby', tag: '−$150', d: 'Not staying with us. Long-term (1+ year) residents only.' }
  ],
  hotelFlex: [
    { v: 'flex', t: 'Ozen is OK too' },
    { v: 'only', t: 'Hotel only, or refund me' }
  ],
  /* 'solo' has no box in the Google Form's Ozen bed question, so it travels in "Any other information" (see soloBackup in app.js). */
  ifOzen: [{ v: 'queen', t: 'My own queen bed, +$175' }, { v: 'single', t: 'My own single bed, +$75' }, { v: 'share', t: 'Sharing the queen bed' }, { v: 'solo', t: 'A solo room, 2× the pass' }],
  /* "No preference": one pick for Ozen and one for the hotel. Same values as ifOzen, shared (the default) first. */
  anyOzen: [{ v: 'share', t: 'Sharing a queen bed', s: 'shared queen bed' }, { v: 'single', t: 'My own single bed, +$75', s: 'own single bed (+$75)' }, { v: 'queen', t: 'My own queen bed, +$175', s: 'own queen bed (+$175)' }, { v: 'solo', t: 'A solo room, 2× the pass', s: 'solo room (2x the pass)' }],
  ifHotel: [{ v: 'share', t: 'A shared room', s: 'shared room' }, { v: 'solo', t: 'A solo room, +$150', s: 'solo room (+$150)' }],
  backupForSingle: [{ v: 'queen', t: 'My own queen bed, +$175' }, { v: 'share', t: 'Sharing the queen bed' }, { v: 'solo', t: 'A solo room, 2× the pass' }],
  backupForQueen: [{ v: 'single', t: 'My own single bed, +$75' }, { v: 'share', t: 'Sharing the queen bed' }, { v: 'solo', t: 'A solo room, 2× the pass' }],
  cottage: [
    { v: 'queen', icon: '👑', t: 'My own queen / double bed', d: 'Downstairs. One-time, not per night.', tag: '+$175', g: 'My own Queen/double Bed, for $175 more' },
    { v: 'single', icon: '🛌', t: 'My own single bed', d: 'Upstairs, a few steps up. One-time, not per night.', tag: '+$75', g: 'My own Single bed, $75 more' },
    { v: 'share', icon: '🤝', t: 'Sharing a queen bed', d: 'With a pre-agreed bedmate, or someone we match to your criteria (for example, same gender).', tag: 'same price', g: 'Sharing a queen bed with pre-agreed bedmate or a same sex/gender gender, same price' }
  ],
  sibling: [
    { v: 'yes', t: 'Yas, sign me up!', g: 'Yas, sign me up!' },
    { v: 'no', t: 'Nah - too lazy 🤪', g: 'Nah, a terrible role-model here' }   // `g` must stay the Google Form's own option text
  ],
  esg: [
    { v: 'no', t: 'Nah, barely supporting myself!', g: 'Nah, barely supporting myself!' },
    { v: 'yes', t: 'Very interested', g: 'Very Interested' },
    { v: 'lead', t: 'Interested, and OK to lead', g: "Very Interested, and I'm also OK to Lead this team" }
  ],
  music: [
    { v: 'no', t: 'Nah, not so talented 🤪', g: 'Nah, not so talented 🤪' },
    { v: 'yes', t: 'Very interested', g: 'Very Interested' },
    { v: 'lead', t: 'Interested, and OK to lead', g: "Very Interested, and I'm also OK to Lead this team" }
  ],
  cer: [
    { v: 'no', t: 'Not today Angels!', g: 'Not today Angels!' },
    { v: 'yes', t: 'Very interested', g: 'Very Interested' },
    { v: 'lead', t: 'Interested, and OK to lead', g: "Very Interested, and I'm also OK to Lead this team" }
  ],
  logi: [
    { v: 'yes', t: 'Yes, tell me more', g: 'Yes, tell me more' },
    { v: 'no', t: 'No', g: 'No' }
  ],
  ladder: [{ v: 'yes', t: 'Hell yeah!', g: 'Hell yeah!' }, { v: 'no', t: 'Not comfortable with that', g: 'Not comfortable with that' }],
  spanish: [{ v: 'yes', t: 'Claro que si!', g: 'Claro que si!' }, { v: 'no', t: 'Nah brah', g: 'Nah brah' }],
  camera: [{ v: 'yes', t: 'Yes', g: 'Yes' }, { v: 'no', t: 'Nah brah', g: 'Nah brah' }],
  mop: [{ v: 'yes', t: 'Yes', g: 'Yes' }, { v: 'no', t: 'Nah, too good for that 🥸', g: 'Nah, too good for that 🥸' }],
  boxes: [{ v: 'yes', t: 'Yes', g: 'Yes' }, { v: 'no', t: "Nah, I'm weak 🤪", g: "Nah, I'm weak 🤪" }],
  avail: [
    { v: 'early', t: 'Yes, I can come early and start work at noon on Tuesday', g: 'Yes, can come early, and start work at noon on Tuesday' },
    { v: 'late', t: 'Yes, I can stay late, till 7 pm on Sunday', g: 'Yes, can stay late till 7pm on Sunday' },
    { v: 'none', t: "Can't do either", g: "Can't do either." }
  ],
  rule: [{ v: 'yes', t: 'Yes, makes sense', g: 'Yes, makes sense' }, { v: 'no', t: 'Not for me, thank you', g: 'Not for me, thank you' }],
  zoukmx: ['Not at all', 'Not likely', 'Maybe', 'Likely', 'Be there Fo Sho'],
  plant: ['Never, stay in school kids!', 'Curious, but never tried', '1-3 experiences', 'Pretty Experienced.', { v: 'I facilitate/hold space for this type of Medicine', t: 'I facilitate / hold space' }],   // v is the Google Form's own option text; t is shorter so it fits a phone dropdown
  paid: [
    { v: 'yes', icon: '💪', t: 'HELL YES I did!', d: 'I am very serious about attending Zouk Family!', g: 'HELL YES I did! I am very serious about attending Zouk Family! 💪' },
    { v: 'no', icon: '😂', t: 'No', d: 'Please ignore my application and all my messages regarding it.', g: 'No, please ignore my application and all my messages regarding it 😂' },
    { v: 'na', icon: '⏳', t: 'Not applicable', d: "I'm a postponed registrant and I've paid the same or more before.", g: "Not Applicable - I'm a Postponed Registrants and I've paid same or more before" }
  ],
  gmailAck: 'Of course, Done!',
  proofAck: 'Makes sense, otherwise my application is not processed.',
  termsAck: 'Yes, I fully agree to all terms mentioned.'
};

/* The FAQ drawer. cat: basics | approval | money | stay | jungle | travel */
window.ZF_OPTIONS.roomAll = [].concat(window.ZF_OPTIONS.roomOzen, window.ZF_OPTIONS.roomHotel, window.ZF_OPTIONS.roomOther);
window.ZF_FAQ_CATS = [
  { v: 'all', t: 'Everything' }, { v: 'basics', t: '🌴 Basics' }, { v: 'approval', t: '✅ Getting in' }, { v: 'money', t: '💸 Money' },
  { v: 'stay', t: '🛏️ Beds & rooms' }, { v: 'jungle', t: '🦟 Jungle life' }, { v: 'travel', t: '✈️ Travel & after' }
];
window.ZF_FAQ = [
  { id: 'when', cat: 'basics', q: 'When exactly is it?', a: '<p><b>Wednesday, Feb 17 to Sunday, Feb 21, 2027</b> (4 nights). We kick off at 2 pm on Wednesday, with a full schedule from day 1.</p><ul><li><b>Arrive before 10 pm on Wednesday.</b> No latecomers, sorry: the first night has ceremonies and an orientation everybody needs to be part of.</li><li>Check-in on Wednesday: from 10 am at Ozen, from 3 pm at the hotel.</li><li>Check-out on Sunday by 12 pm (noon).</li></ul><p>Optional extra nights: Tuesday Pre-Party (Feb 16), Sunday Integration Party (Feb 21, you leave Monday Feb 22) and Monday early arrival (Feb 15).</p>' },
  { id: 'where', cat: 'basics', q: 'Where is it?', a: '<p><b>Ozen</b>, a resort hidden in the jungle between Cancún and Playa del Carmen, Mexico: 5 auditoriums, 4 dining areas, a lagoon pool, a Temazcal and cottages among the trees.</p><p>Fly into <b>Cancún (CUN)</b>, 45 to 60 minutes from the venue. Tulum (TQO) works too, about 1 to 2 hours away.</p>' },
  { id: 'who', cat: 'basics', q: 'Who is it for?', a: '<p>Experienced Zouk dancers. <b>No beginners</b> (less than 6 months of dancing): there are no beginner-level classes, and we want every dance to feel like a great one for both people.</p><p>We keep it small on purpose: <b>150 people maximum, 100% application only</b>, with a balanced number of leads and follows.</p>' },
  { id: 'included', cat: 'basics', q: 'What does the price include?', a: '<ul><li><b>Accommodation:</b> sharing a queen-size bed with one other person. You choose your bedmate later, or we pair you with a suitable person.</li><li><b>Programming:</b> socials, workshops, ceremonies and every other activity.</li><li><b>Food:</b> 3 vegetarian meals a day at Ozen, plus snacks.</li><li><b>Transportation</b> between Ozen and the hotel, day and night.</li></ul><p><b>Not included:</b> your ride from and to the airport, usually $20 to $100 per person depending on how many people share. We help you find people to share with.</p>' },
  { id: 'everyone', cat: 'basics', q: "I've been before. Do I really need to fill this in?", a: '<p>Yes, even you 😅 Everyone completes this form, including past and postponed attendees. For you it is short: your details, your stay and your deposit. Past attendees are automatically approved.</p>' },
  { id: 'culture', cat: 'basics', q: 'What is the culture like?', a: '<p>Think Burning Man + Zouk. The retreat is created and led by the people who come: everyone brings a gift and everyone takes part.</p><p><b>Our values:</b> safety, radical inclusion, curiosity and kindness, initiative, extreme participation, communal effort and gifting.</p><p><b>Not welcome:</b> segregation and division, hate speech, consumption without participation, and transactional norms. No selling, buying, bartering or conditional gifting between members during the event.</p>' },

  { id: 'timeline', cat: 'approval', q: 'How long until I hear back?', a: '<p><b>New attendees:</b> after you submit and your deposit is in, we unleash our research team on you 🧐 and get back to you <b>within a week</b>, usually in under 48 hours when your info is complete, dance video included.</p><p><b>Past members, postponed and pre-approved:</b> if you have made the payment, count yourself in (for the most part 😅).</p><p>Zouk Family organizers have the right to refuse any registration or application and refund all the payment made towards it.</p>' },
  { id: 'deposit', cat: 'approval', q: 'Why do I pay $250 before I am approved?', a: '<p>It is how we know you are serious 😉 Your application is <b>not reviewed without the deposit</b>.</p><p>If you are not approved this year, you get <b>100% of your deposit back</b>. Applying with a partner or best friend? If either of you is not approved, we can refund you both.</p>' },
  { id: 'tierlock', cat: 'approval', q: 'Will my price go up while I wait?', a: '<p>No. If you are accepted, you get the pricing rate of the moment you submitted your application. Prices only go up from tier to tier, so the sooner you apply, the less you pay.</p>' },
  { id: 'ratio', cat: 'approval', q: 'I am a follow. Is it harder to get in?', a: '<p>We aim for an even number of leads and follows, so there is always someone to dance with. As we get closer to the 150 limit we get stricter to keep that balance.</p><p>When more follows than leads have signed up, a follow can be <b>conditionally approved</b> and asked to wait until more leads join. The fastest way in: a lead who has not registered yet applies and mentions your name. That moves you ahead in the queue.</p><p>Your deposit stays fully refundable until you are confirmed.</p>' },
  { id: 'partner', cat: 'approval', q: 'I am applying with my partner or best friend', a: '<p>You both complete this form. If you only want to come when the other is approved too, write their name in the partner field. If either of you is not approved, we can refund you both.</p><p>Otherwise every application is considered separately. If you are confirmed and your friend is not, we match you with another lovely bedmate.</p>' },
  { id: 'video', cat: 'approval', q: 'What should my dance video show?', a: '<ul><li><b>Real social dancing</b> of Zouk, not a choreography or a class demo.</li><li>With a non-beginner partner, and a nice mix of different moves.</li><li>Upload it to YouTube, Facebook, Instagram or Google Drive and make the link <b>accessible to anyone with the link</b>.</li></ul><p>No link handy? Message it to our WhatsApp within 7 days, otherwise you lose your tier standing.</p><p>You dance both roles and want to be considered as a lead? Send a video of you leading.</p>' },

  { id: 'price', cat: 'money', q: 'How much is it right now?', a: '<p><b>Tier 8: $775 per person</b>, in a 2-people room. Tiers 1 to 7 are sold out.</p><p>Every tier is $500 for accommodation, food and venue logistics, plus the pass. You do not need to worry about the math: after you complete this form we confirm your exact total.</p>' },
  { id: 'addons', cat: 'money', q: 'What do the upgrades cost?', a: '<ul><li>Tuesday Pre-Party (Feb 16): +$100</li><li>Sunday Integration Party (Feb 21): +$100</li><li>Monday early arrival (Feb 15): +$100, only together with Tuesday</li><li>Solo room at the hotel: +$150</li><li>Solo room at Ozen: 2× the individual cost</li><li>Ozen cottage, your own single bed (upstairs): +$75, one-time</li><li>Ozen cottage, your own queen / double bed (downstairs): +$175, one-time</li><li>Not staying at Ozen or the hotel (long-term residents only): −$150</li></ul><p>Each extra night includes accommodation, food and programming.</p>' },
  { id: 'pay', cat: 'money', q: 'How do I pay?', a: '<p><b>Venmo or Revolut:</b> @sashaeslami<br><b>PayPal or Wise:</b> sasha.eslami@gmail.com</p><p>Pay in USD and always choose <b>friends and family</b>, so there are no extra fees for us. Otherwise you are responsible for any fees incurred.</p><p>Then send a screenshot of the payment to our WhatsApp, with the name you put on your application. Without it your application is not processed.</p>' },
  { id: 'rest', cat: 'money', q: 'When is the rest due?', a: '<p>Only the $250 deposit is needed to apply. The remainder is due <b>within 48 hours of your approval</b> (for past attendees: within 48 hours of your confirmation).</p><p>Need more time, or a payment plan? Message our WhatsApp and describe your situation.</p>' },
  { id: 'discounts', cat: 'money', q: 'Are there discounts or financial aid?', a: '<p>Yes, based on priority:</p><ul><li><b>Up to $200, everyone:</b> as a Logistics Volunteer you get $200 reimbursed for around 15 hours of work. You apply inside this form.</li><li><b>Up to $150:</b> coming from a lower-income country and going through financial difficulties.</li><li><b>Up to $300:</b> full-time Zouk professionals / artists for at least 2 years.</li><li><b>Up to $100:</b> coming from outside North America and going through financial difficulties.</li></ul><p>Only the Logistics Volunteer discount can be combined with the others. <a href="https://forms.gle/yv1MRqRYe24ZYVpZ9" target="_blank" rel="noopener">Apply for discounts here</a>.</p>' },
  { id: 'volunteerpay', cat: 'money', q: 'How does the volunteer reimbursement work?', a: '<p>Everyone, volunteers included, pays the full price first. If you are chosen as a Logistics Volunteer, you are reimbursed <b>a week after the event</b>, on satisfactory completion of your work: on average $200 for 15 hours, with a 10-hour minimum to be eligible.</p><p>Volunteer roles are confirmed about 3 to 4 weeks before the retreat.</p>' },
  { id: 'refund', cat: 'money', q: 'What is the refund and postponing policy?', a: '<ul><li>Until July 1st, all passes of this edition are 100% refundable.</li><li>After July 1st, any amount paid for a pass is <b>non-refundable and non-transferable</b>. You can postpone your pass to next year instead (once only, and you cover any price difference).</li><li>Postponing is free until November 1st. After that an amount is deducted and the rest carries over: <b>$50</b> Nov 1 to 15, <b>$150</b> Nov 16 to Dec 15, <b>$300</b> Dec 16 to Jan 15.</li><li>From <b>Jan 16</b> no postponing is possible and the full amount is forfeited, also for medical or other urgent reasons.</li></ul><p>Your application deposit is a separate thing: it is 100% refunded if you are not approved.</p><p><a href="https://www.zouk.family/#refund" target="_blank" rel="noopener">Read the full policy</a></p>' },
  { id: 'transfer', cat: 'money', q: 'Can I give my pass to a friend?', a: '<p>No, passes are non-transferable. If you cannot come, you can postpone your pass to the next edition under the conditions in the refund policy.</p>' },

  { id: 'ozenhotel', cat: 'stay', q: 'Ozen or the hotel: what is the difference?', a: '<p><b>🛖 Ozen</b> is the venue itself: you wake up in the jungle and walk to the dance floor. Almost no signal, a fan instead of A/C, full jungle immersion, bugs included.</p><p><b>🏨 The hotel</b> is in the centre of Playa del Carmen, 30 to 45 minutes away by shuttle. You get A/C, fast internet, the beach and all of Playa&#39;s food nearby, and rooms with two beds, so your own bed is possible. Round-the-clock shuttles are included, and there is a room at Ozen where hotel guests can shower and change any time.</p><p>Both come with the same dance floor, the same food at Ozen and the same programme.</p>' },
  { id: 'whoozen', cat: 'stay', q: 'Who gets a spot at Ozen?', a: '<p>Ozen spots go first to people staying <b>both extra nights</b>: the Tuesday Pre-Party (Feb 16) and the Sunday Integration Party (Feb 21). </p><p><b>Why?</b> Ozen is small: it has fewer beds than we have dancers, so part of the family always sleeps at the hotel in Playa del Carmen. Both extra nights happen at Ozen, and the shuttles run on their own, lighter schedule on those days, so the people who are there from Tuesday to Monday are the ones who most need a bed on site. It also keeps logistics simple for everyone.</p><p>The hotel is not a downgrade: same dance floor, same food, same programme, with round-the-clock shuttles on the retreat days.</p><p>Nobody has a room yet. Final room assignments are made around late January / early February, about 3 to 4 weeks before the retreat. In almost every case people get what they asked for, but we cannot promise it.</p>' },
  { id: 'nap', cat: 'stay', q: 'If I am at the hotel, can I nap or shower during the day?', a: '<p>Yes. Shuttles run around the clock, about 30 to 45 minutes each way, so you can pop back whenever you like. There is also a room on site at Ozen where hotel guests can shower or change any time.</p>' },
  { id: 'bedmate', cat: 'stay', q: 'Who will I share a bed with?', a: '<p>Unless you book a solo room or your own bed, you share a queen-size bed with a buddy. You pick your bedmate later in your attendee dashboard, and they need to pick you back.</p><p>Nobody in mind? We match you with someone based on your criteria, as much as possible (for example, same gender). You do not need to find someone yourself.</p>' },
  { id: 'cottage', cat: 'stay', q: 'What are the Ozen cottages like?', a: '<p>The shared rooms are two-story cottages with one bathroom. Downstairs is a queen bed, upstairs are single beds. A cottage sleeps <b>3 people at most</b>, so with any option you share the cottage with up to 2 other people.</p><p>Your own single bed upstairs is +$75, your own queen / double bed downstairs is +$175. Both are one-time, not per night, and only while spots last.</p>' },
  { id: 'solo', cat: 'stay', q: 'Can I have a room to myself?', a: '<p>Yes, while they last: a solo room at the hotel is +$150, and a solo room at Ozen is 2× the individual cost. Both are a room and queen bed fully to yourself. Solo rooms are limited.</p>' },
  { id: 'nearby', cat: 'stay', q: 'Can I stay at my own place or an Airbnb?', a: '<p>Your pass already includes your room, so there is nothing else to book. Staying outside Ozen and the hotel (−$150) is only available for long-term residents of the area, 1 year or more.</p>' },
  { id: 'addlater', cat: 'stay', q: 'Can I change my nights or bed later?', a: '<p>Yes. Once you are in, you can update your extra nights, bed and bedmate in your attendee dashboard at login.zouk.family, or just message us. Extra nights and own beds are limited and go first come, first served, so sooner is safer.</p>' },

  { id: 'wifi', cat: 'jungle', q: 'Is there Wi-Fi or phone signal?', a: '<p>At Ozen there is almost no cell service and only a hint of Wi-Fi near the dining hall. Within 20 minutes of the venue your phone becomes a camera, so tell your people at home before you vanish. The hotel has cell service and fast internet.</p>' },
  { id: 'food', cat: 'jungle', q: 'What is the food like?', a: '<p>Three vegetarian meals a day at Ozen, vegan-friendly too, plus snacks and unlimited drinking water. Ozen is strictly meat-free, so bring your own extra protein if you want it.</p><p>Allergies: tell the Ozen kitchen when you arrive, and tell us beforehand if it is serious. They do their best to adapt, but cannot promise.</p>' },
  { id: 'substances', cat: 'jungle', q: 'Alcohol, weed, smoking?', a: '<p>No alcohol, weed or other substances. That is Ozen&#39;s rule, not a suggestion: people have been kicked out by the venue before, and we cannot bail you out. There is one smoking spot, in the parking area.</p>' },
  { id: 'power', cat: 'jungle', q: 'Power outlets, hair dryers, medical devices?', a: '<p>Rooms have the same flat-pin sockets and voltage as the U.S. (about 110 to 127 V). Coming from elsewhere? Bring an adapter.</p><p><b>No hair dryers or straighteners at Ozen:</b> anything high-wattage can trip the breakers for everybody. Low-power devices such as a laptop charger or a CPAP machine are fine.</p>' },
  { id: 'bugs', cat: 'jungle', q: 'Bugs? Spiders? Mosquitoes?', a: '<p>Welcome to the jungle: tiny bugs, buzzing insects and the occasional friendly spider are part of the deal. Nothing too scary.</p><p>Mosquito repellent is your best friend. Mosquitoes here can carry dengue, so spray up.</p>' },
  { id: 'weather', cat: 'jungle', q: 'What is the weather like?', a: '<p>Days around 21 to 27°C. Nights can drop to 13 to 16°C (55 to 60°F), which feels like a fridge after hours of dancing, so bring warm clothes. Ozen rooms have a fan, no A/C.</p>' },
  { id: 'health', cat: 'jungle', q: 'Health, vaccines and insurance?', a: '<p>Please get travel insurance. For Mexico, basic general vaccinations and Hepatitis A are highly recommended. We are dancers, not doctors, so check with yours.</p><p>Soap, shampoo and towels are provided at Ozen and at the hotel.</p>' },

  { id: 'flights', cat: 'travel', q: 'When should I book my flights?', a: '<p>Book around these times: be at the venue <b>before 10 pm on Wednesday, Feb 17</b>, and check out by noon on Sunday, Feb 21 (Monday, Feb 22 if you stay for the Integration Party).</p><p>New attendee? Wait for your approval before you book anything non-refundable.</p>' },
  { id: 'airport', cat: 'travel', q: 'How do I get from the airport to Ozen?', a: '<p>From Cancún airport it is 45 to 60 minutes, and the last 5 km are a bumpy dirt road through the jungle. Our recommended shuttle driver groups people by arrival time, so you split the cost. There is also the ADO bus to Playa del Carmen plus a taxi.</p><p>It usually comes to $20 to $100 per person. You get the full travel guide, with contacts and a carpool chat, once you are in.</p>' },
  { id: 'google', cat: 'approval', q: 'Why do I sign in with Google?', a: '<p>It does two things. It confirms your email in one tap, and that same email is your key to the attendee dashboard at <b>login.zouk.family</b> later. If you joined us in 2026, or postponed from 2026, it also fills in your details so you do not type them again.</p><p><b>We only use your email address.</b> We never see your password, and we do not read your contacts, calendar, Drive, photos or anything else in your Google account. Nothing is posted anywhere.</p><p>No Google account? Creating one is free and takes about 2 minutes. If you absolutely cannot have one, message us on WhatsApp and we sort out your application together.</p>' },
  { id: 'after', cat: 'travel', q: 'What happens after I am accepted?', a: '<p>You get your attendee dashboard at <b>login.zouk.family</b>. You sign in with Google, which is why we ask for a Gmail address. There you set your nights, your bed and your bedmate, and you find the jungle guide: travel, themes and outfits, packing list and the Ozen map.</p><p>You also join the WhatsApp group, where important and time-sensitive news lands first.</p>' },
  { id: 'workshop', cat: 'travel', q: 'How do I offer a workshop or activity?', a: '<p>Tell us your idea in this form. Once you are in, you get a link to submit the details, and the team gets in touch with hosts about 2 weeks before the retreat to finalise the programme.</p>' },
  { id: 'media', cat: 'travel', q: 'Will I be photographed or filmed?', a: '<p>Yes. By joining you agree that we may photograph and film the retreat and use it on our website and social media. You can ask us to remove or blur a public photo or video where you are the main subject, within 14 days of its release. The details are in the Terms &amp; Waiver.</p>' },
  { id: 'contact', cat: 'travel', q: 'I still have a question', a: '<p>Message us on WhatsApp. Real humans from the Zouk Family team reply to you directly 💚</p><p><a class="btn btn--wa btn--sm" href="https://www.contact.zouk.family/" target="_blank" rel="noopener">Message us on WhatsApp</a></p>' }
];

/* How each answer travels to the Google Form (and so to the same responses sheet as today).
   entry = the question's id in the Google Form. get(s) returns a string, or a list for tick-box questions. */
(function () {
  const O = window.ZF_OPTIONS;
  const g = (list, v) => { const o = list.find(o => o.v === v); return o ? o.g : ''; };
  const multi = (list, vs) => (vs || []).map(v => g(list, v)).filter(Boolean);
  const isNew = s => s.type === 'new', vol = s => s.logi === 'yes';
  const sharingAtOzen = s => s.bed === 'share' && s.acc !== 'hotelOnly' && s.acc !== 'nearby';
  window.ZF_GF = {
    pages: s => {
      const p = [0];
      if (s.type === 'new') p.push(1, 2); else if (s.type === 'postponed') p.push(3); else if (s.type === 'pre') p.push(4);
      p.push(5, 6, 7, 8); if (vol(s)) p.push(9);
      return p;
    },
    fields: [
      { key: 'emailAddress', title: 'Email', get: s => s.email.trim() },
      { entry: 1175723302, title: 'GMAIL', get: () => O.gmailAck },
      { entry: 1549194322, title: 'Your Name (AND what friends call you)', get: s => s.name.trim() + (s.nick.trim() ? ' (' + s.nick.trim() + ')' : '') },
      { entry: 355185004, title: 'Instagram Username', get: s => s.ig.trim() },
      { entry: 1292307296, title: 'WhatsApp Number', get: s => s.wa.trim() },
      { entry: 686019754, title: 'City & Country you primarily live in?', get: s => s.city.trim() },
      { entry: 1313669593, title: 'Are you primarily a lead or follow', get: s => s.role },
      { entry: 341541328, title: 'Which best describes you', get: s => g(O.type, s.type) },
      { entry: 1512930984, title: 'When did you start dancing and training seriously in Zouk?', when: isNew, get: s => s.startYear },
      { entry: 1309235429, title: 'BZDC points', when: isNew, get: s => s.bzdc.trim() },
      { entry: 286138369, title: 'Social dance video', when: isNew, get: s => s.video.trim() || 'Will send the link on WhatsApp within 7 days' },
      { entry: 2008500365, title: 'How comfortable are you dancing as the opposite role?', when: isNew, get: s => g(O.opposite, s.opposite) },
      { entry: 842503627, title: 'Anything else about your Zouk experience?', when: isNew, get: s => s.zoukExtra.trim() },
      { entry: 114459807, title: "Partner's Name (and what they go by)", when: isNew, get: s => s.partner.trim() },
      { entry: 543899615, title: 'Which past Zouk Family member can vouch for you?', when: isNew, get: s => s.vouch.trim() },
      { entry: 1653813817, title: 'What makes you excited about this event?', when: isNew, get: s => s.excited.trim() },
      { entry: 245460573, title: 'What is the gift that you would like to offer to the community?', when: isNew, get: s => s.gift.trim() },
      { entry: 2095959180, title: 'Experience in the area of your offering', when: isNew, get: s => s.giftExp.trim() },
      { entry: 1444931713, title: 'What year are you postponing from?', when: s => s.type === 'postponed', get: s => s.postYear },
      { entry: 1908514146, title: 'How much have you paid before?', when: s => s.type === 'postponed', get: s => s.postPaid.trim() },
      { entry: 1139740089, title: 'What method did you use for payment, and your username?', when: s => s.type === 'postponed', get: s => s.postMethod.trim() },
      { entry: 1637386864, title: 'Which Zouk Family edition did you get approved for?', when: s => s.type === 'pre', get: s => s.preEdition.trim() },
      { entry: 2039660321, title: 'What accommodations do you want?', get: s => g(O.acc, s.acc) },
      { entry: 81918422, title: 'Sharing a bed or solo room', get: s => s.acc === 'nearby' ? O.bedNearby : g(O.bed, s.bed) },
      { entry: 1745359386, title: 'Early Stay / Pre-party, Tuesday Feb 16', get: s => g(O.yesno, s.tue) },
      { entry: 2071240172, title: 'Late Stay / Integration Party, Sunday Feb 21', get: s => g(O.yesno, s.sun) },
      { entry: 1107290591, title: 'Ozen bed options', when: sharingAtOzen, get: s => multi(O.cottage, s.cottage) },
      { entry: 1266650111, title: 'Big Brother/Sister', when: s => s.type === 'past', get: s => g(O.sibling, s.sibling) },
      { entry: 1515896657, title: 'Joining Emotional Support Guardians?', get: s => g(O.esg, s.esg) },
      { entry: 512088617, title: 'Emotional Support Guardians: background', when: s => s.esg === 'yes' || s.esg === 'lead', get: s => s.esgBg.trim() },
      { entry: 1312330046, title: 'Joining Live Music?', get: s => g(O.music, s.music) },
      { entry: 619722189, title: 'Live Music: background', when: s => s.music === 'yes' || s.music === 'lead', get: s => s.musicBg.trim() },
      { entry: 721460072, title: 'Joining Ceremonies Team?', get: s => g(O.cer, s.cer) },
      { entry: 587821073, title: 'Ceremonies: background', when: s => s.cer === 'yes' || s.cer === 'lead', get: s => s.cerBg.trim() },
      { entry: 572611919, title: 'ZoukMX', get: s => s.zoukmx },
      { entry: 1193231830, title: 'Plant Medicine', get: s => s.plant },
      { entry: 1613247457, title: 'Did you send the payment already?', get: s => g(O.paid, s.paid) },
      { entry: 1289066202, title: 'What payment method did you choose?', get: s => s.method },
      { entry: 884699491, title: 'Send Proof of Payment', get: s => s.proof ? O.proofAck : '' },
      { entry: 1771233578, title: 'Terms & Waiver', get: s => s.terms ? O.termsAck : '' },
      { entry: 242342461, title: "Any other information you'd like to provide?", get: s => [
          s.type === 'new' && s.role === 'Lead' && s.referrer.trim() ? 'Referred by: ' + s.referrer.trim() : '',
          s.tue === 'yes' && s.mon ? 'Wants Monday early arrival (Feb 15)' : '',
          s.soloBackup ? 'Would also take a solo room at Ozen (2x the pass) if one is free' : '',
          s.openTo ? 'No preference between Ozen and the hotel. Bed wishes: ' + s.openTo : '',
          s.gEmail && s.gEmail === s.email.trim().toLowerCase() ? 'Email verified with Google sign-in' + (s.gKind === 'past' ? ' (matches a 2026 attendee)' : s.gKind === 'postponed' ? ' (matches a 2026 postponed pass)' : '') : '',
          s.other.trim()
        ].filter(Boolean).join(' | ') },
      { entry: 1115550750, title: 'Logistics Volunteer / Manager', get: s => g(O.logi, s.logi) },
      { entry: 811328070, title: 'Can you climb a very tall ladder?', when: vol, get: s => g(O.ladder, s.ladder) },
      { entry: 1424886622, title: 'Do you speak good Spanish?', when: vol, get: s => g(O.spanish, s.spanish) },
      { entry: 656691570, title: 'Can you operate a professional camera?', when: vol, get: s => g(O.camera, s.camera) },
      { entry: 49518085, title: 'OK with light mopping of the dance floor?', when: vol, get: s => g(O.mop, s.mop) },
      { entry: 19902151, title: 'OK with moving boxes of up to 15 kg?', when: vol, get: s => g(O.boxes, s.boxes) },
      { entry: 1848298694, title: 'Available from Tuesday noon or until Sunday 7 pm?', when: vol, get: s => multi(O.avail, s.avail) },
      { entry: 1199093269, title: 'Pay full price first, reimbursed after the event', when: vol, get: s => g(O.rule, s.rule) }
    ]
  };
})();
