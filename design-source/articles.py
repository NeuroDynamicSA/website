# Three short guides for the Insights block (drafted 18 Dec 2026 for Abadi's review).
# Plain, practical, no client names, no invented numbers.

ARTICLES = [
 dict(
  slug="handover",
  topic="Handover",
  photo="pair",
  mins=5,
  title="What to check before a vendor hands over your platform",
  summary="Six things your team should own and have practised before the people who built the platform leave.",
  body="""
<p>Most platforms are built to be handed over one day. The trouble starts when that day comes and the team taking over finds out what they don't have. A good handover is planned from the first week, and it can be checked. Here is what we look for.</p>

<h2>1. The accounts are in your name</h2>
<p>Repositories, cloud accounts, domain names, certificates and admin access should belong to your organization, with named people on your side as owners. If anything still sits in a vendor's account, list it and agree a date to move it. Access that only one outside person holds is a risk, even when that person is helpful.</p>

<h2>2. Your team can rebuild it</h2>
<p>Ask your engineers to create a fresh environment from the code, without help. If the platform is defined as code, this should take hours, not weeks. Anything they had to do by hand is a gap in the handover, so write it down and fix it before sign-off.</p>

<h2>3. The runbooks have been used</h2>
<p>A runbook nobody has followed is a guess. Each common task, such as a restart, a rollback, a certificate renewal or a scale-up, should have a runbook that someone on your team has already followed on the live system, with the vendor watching rather than doing.</p>

<h2>4. Your team has been on call</h2>
<p>Before the handover, your engineers should have taken real calls, first beside the vendor and then on their own with the vendor as backup. You learn more from two weeks of shared on-call than from any document.</p>

<h2>5. You can read the costs</h2>
<p>Your team should be able to say what each part of the platform costs each month and why. Tag cloud resources by service and owner, and make sure the person who approves the bill can see the same view.</p>

<h2>6. The list is signed by both sides</h2>
<p>Put everything above on one checklist, with a name and a date next to each line. When every line is done, both sides sign. If a line slips, it is easier to see it early and talk about it than to find it after the vendor has gone.</p>

<h2>A short version to keep</h2>
<ul>
<li>Accounts, repositories and access are in your name</li>
<li>Your team has rebuilt an environment from code</li>
<li>Every common task has a runbook your team has followed</li>
<li>Your team has run on-call, first shared, then alone</li>
<li>Costs are tagged and someone on your side reads them</li>
<li>Both sides have signed the checklist</li>
</ul>
"""),
 dict(
  slug="ai-production",
  topic="AI infrastructure",
  photo="dots",
  mins=5,
  title="Five questions before your first AI workload goes to production",
  summary="A demo that works is a good start. These are the questions to answer before real users and real data depend on it.",
  body="""
<p>Getting a model to give a good answer in a demo can take a day. Running it for real users, every day, within a budget and within your rules, takes more planning. Before an AI workload goes to production, we ask five questions.</p>

<h2>1. Where does the data go?</h2>
<p>List every place a request travels: your application, any service that adds context, the model itself and the logs. For each one, note where it runs and who can see the data. If your rules say some data must stay in the Kingdom, check where the model you plan to use is hosted before you build around it, not after.</p>

<h2>2. What does one request cost?</h2>
<p>Work out the cost of a typical request and of a long one, then multiply by the traffic you expect on a busy day. Set a monthly budget and an alert well before it. Simple requests can often go to a smaller, cheaper model, and only the hard ones need the largest.</p>

<h2>3. How will you know the answers are good?</h2>
<p>Write down a set of real questions with answers your experts agree are right, and run them every time you change the prompt, the model or the data. Without that set, every change is a guess. Keep the set growing as users find new cases.</p>

<h2>4. Who gets the call when it goes wrong?</h2>
<p>Treat the AI workload like any other production service. Track response time, error rate and cost, decide what counts as an incident, and name the person on call. Log enough to understand a bad answer later, while keeping out the data your rules say should not be stored.</p>

<h2>5. What happens when the model is unavailable?</h2>
<p>Models change and services have outages. Decide in advance what users see when the model is slow or down: a simpler answer, a queue, or a clear message. Pin the model version you tested, and test again before you move to a new one.</p>

<h2>Start small</h2>
<p>Pick one use case with a clear owner and a clear measure of success. Answer these five questions for it, run it with real users, then take what you learned to the next one.</p>
"""),
 dict(
  slug="pipeline-security",
  topic="Security",
  photo="circuit",
  mins=4,
  title="Adding security checks to every pipeline without slowing releases",
  summary="Where to put each kind of check, how to keep the noise down, and how to keep the evidence your auditors ask for.",
  body="""
<p>Security checks help most when they run on every change, close to the engineer who made it. They help least when they arrive as a long report a week before release. The aim is simple: catch problems early, keep the false alarms low, and keep a record without extra work.</p>

<h2>On every pull request</h2>
<p>Run static analysis on the code, scan the dependencies for known vulnerabilities, and check that no secrets were committed. These checks are fast and the results land in front of the engineer who can fix them. Block the merge only for serious findings, and show the rest as warnings.</p>

<h2>On every build</h2>
<p>Scan the container images you build, and check infrastructure code against your policies before anything is created. Policy as code, for example with Open Policy Agent, turns rules such as "no public storage buckets" into checks that run every time, instead of a document people have to remember.</p>

<h2>Before release</h2>
<p>Run dynamic tests, for example with the open-source ZAP scanner, against a staging environment that looks like production. These find problems that only show up when the application is running, such as missing security headers or weak session handling.</p>

<h2>Keep the noise down</h2>
<p>If a check raises too many false alarms, engineers stop reading it. Review new findings every week at first, mark the false ones with a reason, and tune the rules. Fewer, trusted alerts are worth more than many ignored ones.</p>

<h2>Keep the evidence as you go</h2>
<p>Store the results of each run with the commit and the release they belong to. When an auditor asks how a release was checked, you can show the record instead of rebuilding it by hand.</p>

<h2>Where to start</h2>
<ul>
<li>Week 1: secret scanning and dependency scanning on every pull request</li>
<li>Week 2: static analysis, warnings only, while you tune it</li>
<li>Week 3: image scanning and policy checks on infrastructure code</li>
<li>Week 4: dynamic tests on staging, and evidence stored with each release</li>
</ul>
"""),
]
