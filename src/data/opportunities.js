// CR-11 · Opportunities for Kavin (BSc (Hons) Physics, Ahmedabad University; Year 1 = 2026–27, a 4-year degree).
// Each entry was checked against its official page (or, where noted, the latest official call) on 14 December 2026.
// when: 'now' = Year 1 (2026–27) · 'y2' = Year 2 (2027–28) · 'y34' = Years 3–4 · 'after' = after the BSc.
// next: the next deadline that matters to Kavin (ISO date); exact = true if published, false if expected from last year's pattern.
export const CHECKED = '14 December 2026';
export const WHEN = [['now', 'Year 1 · now'], ['y2', 'Year 2'], ['y34', 'Years 3–4'], ['after', 'After the BSc']];
export const WHERE = ['India', 'Japan', 'Germany', 'Singapore', 'UK', 'Switzerland'];
export const KIND = { research: 'Research', camp: 'Camp & mentoring', competition: 'Competition', scholarship: 'Scholarship', study: 'Study abroad', school: 'School' };

export const OPPS = [
  // ---------------- Year 1 · now
  { id: 'nius', name: 'NIUS Physics / NIUS Astronomy', org: 'HBCSE–TIFR, Mumbai', where: 'India', kind: 'camp', when: 'now', star: true,
    what: 'A two-week enrichment camp in Mumbai for first-year undergraduates, then long-term research projects with mentors across India for about two years. Physics and Astronomy share one form.',
    who: 'First-year B.Sc./B.Sc.(H)/B.S. students with Physics, 60% or more in Class X and XII.', money: 'Travel, stay and meals for the camp are covered.',
    needs: 'Online form and two referee assessments (ask two AU physics teachers early).', window: 'Applications usually Feb–early March; camp in July. 2026 deadline was 5 March.',
    next: '2027-03-05', exact: false, link: 'https://nius.hbcse.tifr.res.in/', why: 'Made for exactly where you are now: it is open only in the first year.' },
  { id: 'iypl', name: 'IYPL → PLANCKS', org: 'Association of Indian Physics Students · IAPS', where: 'India', kind: 'competition', when: 'now',
    what: 'India’s team physics exam (teams of 3–4). The winning team represents India at PLANCKS, the international physics competition for bachelor’s and master’s students (PLANCKS 2027: Honduras, May).',
    who: 'Bachelor’s, master’s or dual-degree students; at least half the team enrolled in India.', money: 'The winning team’s PLANCKS entry fee is paid through AIPS (members must join AIPS).',
    needs: 'A team of 3–4 classmates. Practice with past PLANCKS papers.', window: 'Registration usually closes late January; online exam early February (2025: register by 25 Jan, exam 8–9 Feb).',
    next: '2027-01-25', exact: false, link: 'https://www.iaps.info/', why: 'First-year students have taken part before. Good practice with classmates, and a strong CV line.' },
  { id: 'rri-vsp', name: 'RRI Visiting Student Program', org: 'Raman Research Institute, Bengaluru', where: 'India', kind: 'research', when: 'now',
    what: 'A research visit of 4 weeks to 6 months with an RRI scientist in astronomy, light and matter physics, soft matter or theoretical physics.',
    who: 'Undergraduate and master’s students (any year).', money: 'See RRI’s page for support during the visit.',
    needs: 'Academic background and the kind of work you want to do; approach a scientist whose work interests you.', window: 'Runs throughout the year.',
    next: null, exact: false, link: 'https://www.rri.res.in/', why: 'Open from the first year, any time of year: a realistic first research experience.' },
  { id: 'au', name: 'Research with your own professors', org: 'Ahmedabad University', where: 'India', kind: 'research', when: 'now',
    what: 'Ask an AU physics professor about a small reading or research project, during term or the summer.',
    who: 'AU students.', money: 'Usually unpaid; sometimes credit.', needs: 'A short email or chat after class: what interests you and what you have already tried.',
    window: 'Any time; start in Semester 2.', next: null, exact: false, link: 'https://ahduni.edu.in/', why: 'The easiest first step, and the recommendation letters every other programme asks for come from here.' },
  { id: 'prl', name: 'PRL Summer Internship Programme', org: 'Physical Research Laboratory, Ahmedabad', where: 'India', kind: 'research', when: 'y2',
    what: '45 days on a PRL research project (astronomy, space and atmospheric physics, optics, theoretical physics and more), hybrid mode. In your own city.',
    who: 'Undergraduate and postgraduate students from Indian institutions; earlier calls preferred final-year undergraduates. Check the year rule in the 2027 call.', money: 'Certificate; limited paid accommodation for interns on site.',
    needs: 'Pick projects from PRL’s list, contact the scientist, then apply online.', window: 'Call usually in March; internship May–July (2026: 11 May–10 July).',
    next: '2027-03-15', exact: false, link: 'https://www.prl.res.in/prl-eng/home', why: 'Next door, in Ahmedabad. Watch the March call; if Year 1 is not allowed, aim for 2028.' },
  { id: 'inspire', name: 'INSPIRE-SHE Scholarship', org: 'Department of Science & Technology, Government of India', where: 'India', kind: 'scholarship', when: 'now',
    what: 'A yearly scholarship plus a mentorship grant for science undergraduates who were in the top band of their Class 12 board or entrance ranks.',
    who: 'Students in B.Sc./B.S./Integrated M.Sc. in natural sciences who meet the Class 12 merit rule; each call is for one Class 12 batch.', money: 'Annual scholarship and summer-project grant (see the current guidelines).',
    needs: 'Class 12 marks and rank proof, enrolment certificate, Aadhaar-linked bank account.', window: 'The call for 2025 Class 12 students ran 7 Nov–7 Dec 2026. The call for 2026 Class 12 students (Kavin’s batch) is expected about a year later.',
    next: null, exact: false, link: 'https://online-inspire.gov.in', why: 'Check now whether your Class 12 result qualifies, so the next call is not missed.' },

  // ---------------- Year 2 (2027–28)
  { id: 'srfp', name: 'Science Academies’ Summer Research Fellowship (SRFP)', org: 'IASc · INSA · NASI', where: 'India', kind: 'research', when: 'y2', star: true,
    what: 'Two months of research with a scientist anywhere in India, matched to your interests.',
    who: 'B.S./B.Sc. students in the II year only; 65% average in core subjects from Class X.', money: 'Living allowance and round-trip train fare.',
    needs: 'Online form, mark sheets from Class X, a recommendation, and choice of guides from the list.', window: 'Opens about September; 2027 call closed 30 Nov 2026. You apply in autumn 2027 for summer 2028.',
    next: '2027-11-30', exact: false, link: 'https://www.ias.ac.in', why: 'India’s biggest national summer research scheme.' },
  { id: 'icts', name: 'ICTS S. N. Bhatt Memorial Excellence Fellowship', org: 'ICTS–TIFR, Bengaluru', where: 'India', kind: 'research', when: 'y2',
    what: 'Eight weeks (mid-May to mid-July) on theoretical physics research with ICTS faculty and postdocs.',
    who: 'Undergraduates in their 3rd year or later; exceptional students who have completed 2nd year may apply.', money: 'Stipend and accommodation.',
    needs: 'Online application and two referees.', window: 'Deadline mid-December (2027 programme: 15 Dec 2026).',
    next: '2027-12-15', exact: false, link: 'https://www.icts.res.in/', why: 'Top theory programme; a stretch target for summer 2028, a solid one for 2029.' },
  { id: 'rri-schools', name: 'RRI Radio Astronomy Winter School · Astronomy Summer School', org: 'Raman Research Institute', where: 'India', kind: 'school', when: 'y2',
    what: 'Winter school at the Gauribidanur radio observatory (2nd and 3rd year students), and a funded summer school with an 8-week internship (after 2 years of study).',
    who: 'Physics undergraduates in 2nd–3rd year (winter school); completed 4 semesters (summer school).', money: 'See each year’s call.',
    needs: 'Application with interest statement.', window: 'Winter school in February; summer school applications in spring.',
    next: null, exact: false, link: 'https://www.rri.res.in/', why: 'Hands-on observing for a student who loves the sky.' },
  { id: 'utrip', name: 'UTRIP · University of Tokyo Research Internship', org: 'University of Tokyo, School of Science', where: 'Japan', kind: 'research', when: 'y2', star: true,
    what: 'Six weeks of full-time lab research in Tokyo in physics, astronomy, chemistry, earth science or biology, with talks and cultural activities.',
    who: 'Bachelor’s students outside Japan who have completed at least one full year of their degree.', money: 'Funded programme (see the current call for what is covered).',
    needs: 'Online form, transcripts, recommendation, choice of host labs.', window: 'Deadline late December for the next summer (UTRIP 2027: 25 Dec 2026).',
    next: '2027-12-25', exact: false, link: 'https://www.s.u-tokyo.ac.jp/en/utrip/', why: 'The most direct route to research in Japan from Year 2. Apply Dec 2027 for summer 2028.' },

  // ---------------- Years 3–4
  { id: 'iucaa', name: 'IUCAA Vacation Students’ Programme', org: 'IUCAA, Pune', where: 'India', kind: 'research', when: 'y34',
    what: 'Seven weeks of astronomy and astrophysics research projects, ending with a seminar.',
    who: 'Students in 4-year basic-science undergraduate programmes who have just completed 3rd year (also M.Sc. 1st year).', money: '₹10,000, free campus lodging and rail fare.',
    needs: 'Online application and referee recommendations.', window: 'Applications in March.', next: null, exact: false,
    link: 'https://www.iucaa.in/', why: 'One of India’s leading astrophysics centres: summer 2029.' },
  { id: 'vsrp', name: 'NCRA-TIFR Visiting Students’ Research Programme', org: 'NCRA–TIFR, Pune', where: 'India', kind: 'research', when: 'y34',
    what: 'Two months of radio astronomy research at the centre that runs the Giant Metrewave Radio Telescope.',
    who: 'Students completing a 4-year B.Sc. (Physics, Astronomy, Applied Maths or Electronics) in the following year.', money: '₹9,000 a month and hostel.',
    needs: 'Online application and referee assessments.', window: 'Opens mid-January, closes about mid-February.', next: null, exact: false,
    link: 'https://www.ncra.tifr.res.in/', why: 'Summer before final year (2029).' },
  { id: 'ipr', name: 'IPR Summer School Programme', org: 'Institute for Plasma Research, Gandhinagar', where: 'India', kind: 'research', when: 'y34',
    what: 'Six weeks of plasma physics and technology research with IPR faculty, next to Ahmedabad.',
    who: 'Pre-final-year students; check the year rule and eligible subjects in each year’s brochure.', money: 'See brochure.',
    needs: 'Online application.', window: 'Brochure usually released early in the year.', next: null, exact: false,
    link: 'https://www.ipr.res.in/', why: 'Fusion and plasma research next to Ahmedabad.' },
  { id: 'wise', name: 'DAAD WISE', org: 'German Academic Exchange Service', where: 'Germany', kind: 'research', when: 'y34', star: true,
    what: '2–3 months of research at a German university or institute with a professor you find yourself.',
    who: 'Indian nationals in the 5th or 6th semester of a 4-year bachelor’s at a selected Indian institution; 85% or CGPA 8.5.', money: '€861 a month, €1,050 travel, insurance.',
    needs: 'Invitation from a German professor (contact them months ahead), transcripts.', window: 'Deadline about 10 November for the next summer.',
    next: '2028-11-10', exact: false, link: 'https://www.daad.in/',
    why: 'Only for selected institutions: ask AU’s international office whether AU is on the DAAD list. If not, aim for DESY or a master’s in Germany.' },
  { id: 'desy', name: 'DESY Summer Student Programme', org: 'DESY, Hamburg / Zeuthen', where: 'Germany', kind: 'research', when: 'y34',
    what: '7½ weeks in particle, accelerator, photon or astroparticle physics groups, with a lecture series.',
    who: 'Students who have completed three years of university study by the summer; all nationalities (with listed exceptions).', money: 'Financial support and free hostel.',
    needs: 'Online application and a reference.', window: 'Deadline 31 January each year.', next: '2029-01-31', exact: false,
    link: 'https://summerstudents.desy.de', why: 'Summer 2029, after Year 3.' },
  { id: 'cern', name: 'CERN Summer Student Programme', org: 'CERN, Geneva', where: 'Switzerland', kind: 'research', when: 'y34',
    what: '8–13 weeks on a CERN team in physics, engineering or computing, with lectures.',
    who: 'Bachelor’s and master’s students; the call is open to member and non-member state nationals (India is an associate member). Check the study-years rule in each call.', money: 'Daily allowance (CHF 94 a day in 2027), travel.',
    needs: 'Online application, transcripts, references.', window: 'Deadline in January (2027 call: 21 January 2027).', next: '2029-01-21', exact: false,
    link: 'https://careers.cern/', why: 'Best in Years 3–4.' },
  { id: 'sipga', name: 'A*STAR SIPGA', org: 'A*STAR, Singapore', where: 'Singapore', kind: 'research', when: 'y34',
    what: '2–6 months of research at an A*STAR institute, including physical sciences and quantum.',
    who: '3rd and 4th year undergraduates from overseas universities, on track for a first-class or upper-second degree.', money: 'Monthly stipend (S$2,000 in recent brochures).',
    needs: 'Choose up to 3 projects, passport, transcripts, CV.', window: 'Rolling; apply at least 4 months before the start.', next: null, exact: false,
    link: 'https://www.a-star.edu.sg/Scholarships', why: 'Singapore’s open door for Indian undergraduates.' },
  { id: 'ntu', name: 'NTU India Connect Research Fellowship', org: 'Nanyang Technological University, Singapore', where: 'Singapore', kind: 'research', when: 'y34',
    what: 'A paid research stay at NTU.', who: 'Only students of NTU’s ten partner Indian institutions, nominated by their university.', money: 'Paid fellowship.',
    needs: 'University nomination.', window: 'NTU contacts partner universities directly.', next: null, exact: false,
    link: 'https://www.ntu.edu.sg/', why: 'Ask AU whether it is a partner; if not, use SIPGA instead.' },
  { id: 'oist', name: 'OIST Research Internship', org: 'Okinawa Institute of Science and Technology', where: 'Japan', kind: 'research', when: 'y34',
    what: '3–6 months in an OIST lab in Okinawa; a known route into OIST’s fully funded PhD.',
    who: 'Undergraduate (later years) and master’s students, and recent graduates.', money: '2,400 JPY per working day, plus support.',
    needs: 'Online application (small fee), statement, recommendation, transcripts.', window: 'Two rounds: 15 April (autumn start) and 15 October (spring start).', next: null, exact: false,
    link: 'https://www.oist.jp/', why: 'Fully English-language Japanese research university.' },

  // ---------------- After the BSc
  { id: 'nagoya', name: 'Nagoya University G30 Master’s (Physics & Mathematics)', org: 'Nagoya University', where: 'Japan', kind: 'study', when: 'after', star: true,
    what: 'A master’s programme taught in English; no Japanese needed at entry. Nagoya’s physics department is home to several Nobel laureates (Kobayashi, Maskawa).',
    who: 'Applicants who will have completed 16 years of education (a 4-year bachelor’s after Class 12).', money: 'Apply together with MEXT or university scholarships.',
    needs: 'Transcripts, research plan, references, English test.', window: 'Graduate rounds open around January and May each year.', next: null, exact: false,
    link: 'https://admissions.g30.nagoya-u.ac.jp/', why: 'Your Nagoya route. Nagoya’s summer programmes are for exchange-partner universities: ask AU whether it has an agreement with Nagoya.' },
  { id: 'mext', name: 'MEXT Japanese Government Scholarship (Research Student)', org: 'Embassy of Japan in India', where: 'Japan', kind: 'scholarship', when: 'after',
    what: 'Full scholarship for a master’s or PhD at a Japanese university (tuition, monthly allowance, flights).',
    who: 'Bachelor’s graduates (apply in the final year).', money: 'Fully funded.', needs: 'Research plan, written test and interview at the Embassy.',
    window: 'Embassy call in April–May (2027 round: 20 April–15 May 2026).', next: '2029-05-15', exact: false,
    link: 'https://www.in.emb-japan.go.jp/', why: 'Pairs with Nagoya G30: apply in April–May of Year 4.' },
  { id: 'de-masters', name: 'Master’s in Germany (DAAD scholarships)', org: 'German universities · DAAD India', where: 'Germany', kind: 'study', when: 'after',
    what: 'English-taught physics master’s at German universities; DAAD scholarships for selected courses.',
    who: 'Bachelor’s graduates; requirements vary by course.', money: 'DAAD scholarships for some courses.', needs: 'Transcripts, English test, statement; course deadlines vary.',
    window: 'Course-by-course deadlines, many from June to October for the following year.', next: null, exact: false,
    link: 'https://www.daad.in/en/', why: 'Strong physics, low cost. Start shortlisting in Year 3.' },
  { id: 'uk', name: 'UK master’s: Commonwealth and Chevening', org: 'Commonwealth Scholarship Commission · UK FCDO', where: 'UK', kind: 'scholarship', when: 'after',
    what: 'Fully funded one-year UK master’s. Commonwealth Master’s applications go through India’s nominating agency; Chevening is for future leaders.',
    who: 'Indian graduates; Chevening needs about two years of work experience after the degree.', money: 'Fully funded.',
    needs: 'Essays, references, UK university offers.', window: 'Commonwealth: about September–October; Chevening: August–early October.', next: null, exact: false,
    link: 'https://cscuk.fcdo.gov.uk/masters', why: 'For later: Chevening only after some work experience.' },
  { id: 'sg-phd', name: 'PhD in Singapore (CQT · NUS · NTU)', org: 'Centre for Quantum Technologies and Singapore universities', where: 'Singapore', kind: 'study', when: 'after',
    what: 'Funded PhDs, including the National Quantum Scholarships Scheme at CQT.',
    who: 'Strong bachelor’s or master’s graduates.', money: 'Monthly stipend plus allowances.', needs: 'Contact supervisors; applications year-round at CQT.',
    window: 'Year-round (CQT).', next: null, exact: false, link: 'https://www.cqt.sg/', why: 'If quantum physics becomes your favourite.' },
];

/** Calendar days from today to an ISO date: 0 = today, negative = passed. */
export const daysTo = (iso, now = new Date()) => Math.round((new Date(iso + 'T00:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
/** The next deadline among opportunities open to Kavin now (for Home). */
export function nextForNow(now = new Date(), plan = []) {
  return OPPS.filter(o => (o.when === 'now' || plan.includes(o.id)) && o.next && daysTo(o.next, now) >= 0).sort((a, b) => a.next.localeCompare(b.next))[0] || null;
}
/** "25 Jan 2027" */
export const longDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
/** "in 42 days" / "tomorrow" / "today" */
export const inDays = d => d === 0 ? 'today' : d === 1 ? 'tomorrow' : d < 60 ? `in ${d} days` : `in about ${Math.round(d / 30)} months`;
