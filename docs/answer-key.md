# Test Kitchen: Instructor Answer Key

_Generated from `src/data/source/orders.json` and `src/data/source/questions.json` by `npm run answer-key`. Do not edit by hand._

## Game orders

### Order 1: K1 · 2.1 Test Policy and Strategy (TPS) · G1 Establish a Test Policy

- **TMMi basis:** TMMi v2.0, PA 2.1 (p. 27), G1 (pp. 28–30)
- **Practices:** P1.1 Define test goals; P1.2 Define test policy; P1.3 Distribute the test policy to stakeholders
- **Expert rating:** Not Achieved. Neither a generic quality slogan (E01) nor an unapproved personal draft (E02) establishes a test policy. E03 confirms that teams have no formal, approved, and distributed policy guiding their testing decisions.

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E01 Company Culture Handbook | Back to Grill | A dedicated test policy defining explicit test goals and principles—not just a generic quality slogan. | Relevant to organizational quality, but a generic slogan does not define test goals, test principles, or a formal test policy. |
| E02 Unapproved Policy Draft | Back to Grill | Proof that this draft was reviewed, approved by senior management, and shared across all teams. | Directly related to test policy, but an unapproved draft kept in a personal folder is insufficient evidence of an established and distributed policy. |
| E03 Developer Interview Note | Add to Burger | – | Valid evidence directly demonstrating that no approved, distributed test policy exists or guides engineering teams. |
| E04 Support Ticket Spike | Discard | – | Describes the production incident impact and customer support response, which does not provide evidence for evaluating PA 2.1 Test Policy. |

- **Customer objection:** Hold on, Chef! 'Not Achieved' feels harsh. Our handbook commits to quality, and Göksu already wrote a policy draft—surely that earns at least 'Partially Achieved'?
- **Answer:** evidence E03; reasoning "Quality slogans and unapproved personal drafts do not constitute a formal, distributed test policy."
- **Why:** E03 directly refutes the claim that a usable policy exists in practice; without management agreement (P1.2) and distribution (P1.3), G1 is Not Achieved.
- **Misconception:** Treating a generic quality slogan and an unapproved personal draft as a valid test policy.
- **Hint (Chef's Choice):** Do a general quality slogan or an unapproved personal draft count as an official policy? Check whether teams actually know it exists.

### Order 2: K1 · 2.6 Implementation and Habit (IH) · G2 Implement Infrastructure

- **TMMi basis:** TMMi v2.0, PA 2.6 (p. 66), G2 (pp. 68–70)
- **Practices:** P2.1 Develop and maintain test processes; P2.2 Train people; P2.3 Provide resources to perform the test processes; P2.4 Monitor implementation
- **Expert rating:** Largely Achieved. Test processes are documented and taught (E05), each team has budgeted QA time, and monthly audits show the practices held even in a deadline sprint (E07), so P2.1–P2.4 are in place. Two untrained new hires and one deviation in ten sampled stories are minor weaknesses, which makes G2 Largely, not Fully, Achieved. The Slack reminder (E06) adds nothing on its own.

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E05 Test Process Handbook & Training Log | Add to Burger | – | Shows documented, maintained test processes (P2.1) and training for almost all staff (P2.2). The two untrained new hires are a minor, already planned gap. |
| E06 Manager Reminder Message | Back to Grill | Documented test processes, staff training records, adequate time/resources, and ongoing implementation monitoring. | Shows informal encouragement, which is relevant to process adoption, but an ad-hoc Slack reminder does not establish documented processes, training, or implementation monitoring. |
| E07 Process Compliance Check | Add to Burger | – | Shows budgeted test resources (P2.3) and regular implementation monitoring (P2.4), with the process holding even under deadline pressure. One deviation in ten sampled stories is a minor weakness. |

- **Customer objection:** Hold on, Chef! On Friday hundreds of 0-TL orders reached our restaurants. How can 2.6 be 'Largely Achieved'? The incident proves our test process never took hold. This should be 'Not Achieved'!
- **Answer:** evidence E07; reasoning "Each goal is rated on its own practices; a monitored habit with only minor gaps is 'Largely Achieved'."
- **Why:** E07 shows the process was monitored and followed even under deadline pressure. Friday's incident came from gaps in planning commitment, control, test design and the test environment (orders 3–6), not from missing process infrastructure.
- **Misconception:** Assuming a production incident proves every process area failed, and that any remaining gap rules out 'Largely Achieved'.
- **Hint (Chef's Choice):** Does an incident caused somewhere else cancel process infrastructure that works? Check documentation, training, resources and monitoring, then ask how big the remaining gaps really are.

### Order 3: K2 · 2.2 Test Planning (TPL) · G5 Obtain Commitment to the Test Plan

- **TMMi basis:** TMMi v2.0, PA 2.2 (p. 33), G5 (pp. 42–43)
- **Practices:** P5.1 Review test plan and obtain commitments; P5.2 Reconcile work and resource levels
- **Expert rating:** Partially Achieved. An initial risk-based plan existed and was shared (E08), preventing a Not Achieved rating. Yet after scope changed, work and resources were not reconciled (P5.2, E10), and a one-line plan edit with agreement assumed from silence (E09) replaced a genuine review and commitment (P5.1).

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E08 Sprint Test Plan | Add to Burger | – | Concrete evidence that a structured, risk-based test plan was established and shared with teams at sprint start. |
| E09 Coupon Rule Change | Back to Grill | Records of test plan review, reconciled work and resource levels, and renewed stakeholder commitment. | Relevant to test plan commitment, but a one-line plan edit and agreement assumed from silence are insufficient proof of review, reconciled work and resources, and renewed commitment. |
| E10 Unupdated Plan & Risk Gap | Add to Burger | – | Valid evidence directly proving that new risks were not incorporated, work and resource levels were not reconciled (P5.2), and the changed scope lacked commitment (P5.1). |
| E11 Payment Sandbox Outage | Discard | – | Although part of the same incident timeline, this record concerns test environment availability (PA 2.5), not test planning (PA 2.2). |

- **Customer objection:** Hold on, Chef! Göksu shared the plan on Monday, Zeynep added the new coupon rule on Wednesday, and nobody objected. Silence means everyone agreed. Doesn't 2.2 deserve 'Largely' or 'Fully Achieved'?
- **Answer:** evidence E10; reasoning "Commitment must be obtained actively: after a scope change the plan is reviewed, work and resources are reconciled, and stakeholders explicitly agree."
- **Why:** E10 shows the plan no longer matched the changed scope and that QA's request to revise it went unanswered. Silence was not agreement, and no renewed commitment followed.
- **Misconception:** Treating silence after a plan edit as stakeholder commitment, without a review or reconciling work and resources after the scope change.
- **Hint (Chef's Choice):** Does 'nobody objected' mean the stakeholders committed to the changed plan? Look for a real review and explicit agreement after the scope change.

### Order 4: K2 · 2.3 Test Monitoring and Control (TMC) · G3 Manage Corrective Actions to Closure

- **TMMi basis:** TMMi v2.0, PA 2.3 (p. 44), G3 (pp. 50–51)
- **Practices:** P3.1 Analyze issues; P3.2 Take corrective action; P3.3 Manage corrective action
- **Expert rating:** Partially Achieved. Progress and unmet exit criteria were monitored with concrete numbers (E12). However, meeting to express confidence (E13) without logging, agreeing on, and tracking a corrective action (P3.1–P3.3) leaves the control loop incomplete.

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E12 Daily Test Status Report | Add to Burger | – | Directly shows objective progress monitoring alongside a clear failure to initiate and manage a corrective action (P3.2–P3.3) for unmet exit criteria. |
| E13 Afternoon Status Update | Back to Grill | A documented corrective action with an owner, agreed mitigation steps, and closure tracking for the deviation. | Mentions a status meeting and monitoring, but subjective reassurance is insufficient without documented corrective actions and closure tracking. |
| E14 Campaign Banner & Push | Discard | – | Marketing launch communication provides no evidence regarding test monitoring or corrective action control (PA 2.3). |

- **Customer objection:** Wait, Chef! Zeynep, Göksu, and Mert met on Friday afternoon, discussed the bumps, and stayed on top of things. If the team meets regularly, why only 'Partially Achieved'?
- **Answer:** evidence E12; reasoning "Holding a meeting is not control; 2.3 requires analyzing deviations, defining corrective actions, and tracking closure."
- **Why:** E12 demonstrates that a critical exit-criteria deviation was identified but left without any corrective action or closure tracking.
- **Misconception:** Assuming that holding a status meeting and saying 'we are tracking it' satisfies test control without taking corrective action.
- **Hint (Chef's Choice):** Does holding a meeting and saying 'we are tracking it' control a deviation?

### Order 5: K3 · 2.4 Test Design and Execution (TDE) · G1 Perform Test Analysis and Design

- **TMMi basis:** TMMi v2.0, PA 2.4 (p. 52), G1 (pp. 53–55)
- **Practices:** P1.1 Study and analyze the test basis; P1.2 Identify and prioritize test conditions; P1.3 Identify and prioritize test cases; P1.4 Identify specific test data; P1.5 Maintain horizontal traceability with requirements
- **Expert rating:** Partially Achieved. Baseline single-coupon test cases were designed and run (E15) alongside happy-path unit tests (E16). Because boundary and negative scenarios for the high-risk multi-coupon rule were never designed (P1.2–P1.5), G1 is only Partially Achieved.

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E15 Test Case & Execution Log | Add to Burger | – | Clearly documents both baseline single-coupon test design and the complete absence of boundary and negative test cases (P1.2–P1.3) for the updated multi-coupon rule. |
| E16 Developer Unit Test Note | Back to Grill | Boundary and negative test cases traced to updated requirements and risks, with specific test data. | Relevant to testing the new feature, but two happy-path unit tests alone are insufficient evidence of systematic risk-based test analysis and design. |
| E17 Restaurant Commission Terms | Discard | – | Commercial commission terms and accounting updates are unrelated to test analysis, design, or execution (PA 2.4). |

- **Customer objection:** Chef, isn't 'Partially Achieved' too strict for 2.4? Göksu ran 14 test cases and Mert's new unit tests turned green—surely that deserves 'Largely Achieved'!
- **Answer:** evidence E15; reasoning "Passing happy-path tests is not enough; 2.4 requires systematic boundary and negative cases covering updated risks."
- **Why:** E15 directly confirms that critical edge cases (discounts exceeding cart totals) were omitted from test analysis and design.
- **Misconception:** Believing that passing a few happy-path tests proves adequate test analysis and design.
- **Hint (Chef's Choice):** Do two passing happy-path unit tests prove thorough test design for a new stacking rule? Look closely at which scenarios were never designed.

### Order 6: K3 · 2.5 Test Environment (TEV) · G3 Manage and Control Test Environments

- **TMMi basis:** TMMi v2.0, PA 2.5 (p. 60), G3 (pp. 64–65)
- **Practices:** P3.1 Perform test environment management; P3.2 Perform generic test data management; P3.3 Coordinate the availability and usage of the test environments; P3.4 Report and manage test environment incidents
- **Expert rating:** Not Achieved. Provisioning an accessible server (E19) does not satisfy G3. Unmanaged feature flags and API endpoints (P3.1, E18), uncoordinated overwrites wiping generic test data (P3.2–P3.3), and missing incident tracking (P3.4, E20) confirm G3 is Not Achieved.

| Evidence | Correct zone | Missing information (if grill) | Why |
|---|---|---|---|
| E18 Live vs. Staging Postmortem | Add to Burger | – | Direct evidence of unmanaged environment settings, API endpoints, and feature flags (P3.1) causing severe production-staging drift. |
| E19 Staging Server Setup Wiki | Back to Grill | Records of environment configuration management, generic test data restore, shared reservation schedules, and incident tracking. | Shows an environment was provisioned (related to G2), but does not demonstrate ongoing environment management, data control, usage coordination, or incident tracking (G3). |
| E20 Shared Environment Overwrite | Add to Burger | – | Concrete evidence that generic test data management (P3.2), cross-team reservation coordination (P3.3), and environment incident tracking (P3.4) are missing. |

- **Customer objection:** Wait, Chef! Why 'Not Achieved' for 2.5? Our staging server is live, runs all three apps, and both teams access it over VPN!
- **Answer:** evidence E18; reasoning "Having a running server is insufficient; 2.5 G3 requires managing settings, test data, shared bookings, and environment incidents."
- **Why:** E18 proves staging settings and endpoints were unmanaged and diverged critically from production.
- **Misconception:** Equating the mere existence of a running staging server with a managed and controlled test environment.
- **Hint (Chef's Choice):** Does merely having a staging server prove that its settings, test data, bookings and incidents are managed?

## Pre-test and post-test (same 8 questions)

| # | Unit | Outcome | Level | Correct answer | TMMi basis |
|---|---|---|---|---|---|
| Q1 | K1 | LO1 | Analyze | Q1-C: Insufficient evidence (Back to Grill) because it lacks stakeholder approval and company-wide distribution. | TMMi v2.0, PA 2.1 G1 (P1.2–P1.3), pp. 28–30 |
| Q2 | K1 | LO2 | Evaluate | Q2-B: Partially Achieved — some resources and sporadic execution exist, but processes, training, and monitoring do not sustain the habit under pressure. | TMMi v2.0, PA 2.6 G2 (P2.1–P2.4), pp. 68–70 |
| Q3 | K2 | LO3 | Evaluate | Q3-D: By explaining that G5 requires reconciling changed work with available resources and obtaining renewed, explicit stakeholder commitment, not assuming agreement from silence. | TMMi v2.0, PA 2.2 G5 (P5.1–P5.2), pp. 42–43 |
| Q4 | K2 | LO1 | Apply | Q4-A: Irrelevant (Discard) — it concerns test environment availability (PA 2.5), not test planning (PA 2.2). | TMMi v2.0, PA 2.2 (p. 33) vs PA 2.5 (p. 60) |
| Q5 | K2 | LO3 | Evaluate | Q5-C: Meeting and expressing confidence is not control; G3 requires analyzing issues, defining agreed corrective actions, and tracking them to closure. | TMMi v2.0, PA 2.3 G3 (P3.1–P3.3), pp. 50–51 |
| Q6 | K3 | LO2 | Evaluate | Q6-B: Partially Achieved — baseline and happy-path tests exist, but systematic test design techniques and traceability were skipped for the high-risk change. | TMMi v2.0, PA 2.4 G1 (P1.2–P1.5), pp. 53–55 |
| Q7 | K3 | LO3 | Evaluate | Q7-D: Merely having a running server is insufficient; G3 requires managing configurations, controlling generic test data, coordinating shared usage, and tracking environment incidents. | TMMi v2.0, PA 2.5 G3 (P3.1–P3.4), pp. 64–65 |
| Q8 | K1 | LO1 | Analyze | Q8-A: Valid evidence (Burger) — credible records demonstrating a practice gap are essential evidence for justifying a low rating. | TMMi v2.0, PA 2.1 G1 (P1.3), pp. 28–30 |

- **Q1:** Under TMMi v2.0 PA 2.1 G1, a test policy must be agreed upon with stakeholders such as senior management (P1.2) and distributed across the organization (P1.3). An unapproved personal draft is relevant but insufficient on its own.
- **Q2:** PA 2.6 G2 requires documented processes (P2.1), trained staff (P2.2), adequate resources (P2.3), and implementation monitoring (P2.4) so processes persist during stress. Dedicated QA staff and one calm sprint show partial progress, but major gaps remain.
- **Q3:** PA 2.2 G5 requires reviewing the plan with stakeholders to obtain real commitments (P5.1) and reconciling differences between estimated work and available resources (P5.2) when scope changes.
- **Q4:** A record can be authentic and part of the same incident timeline yet belong to a different TMMi process area. Staging API outages fall under PA 2.5 (Test Environment), not PA 2.2 (Test Planning).
- **Q5:** PA 2.3 G3 requires analyzing significant deviations (P3.1), determining and agreeing on appropriate corrective actions such as deferring release or reducing scope (P3.2), and monitoring those actions to closure (P3.3).
- **Q6:** PA 2.4 G1 covers deriving prioritized test conditions and cases using test design techniques such as boundary value analysis (P1.2–P1.3), identifying specific test data (P1.4), and maintaining horizontal traceability with requirements (P1.5).
- **Q7:** PA 2.5 G3 explicitly comprises environment configuration/systems management (P3.1), generic test data management (P3.2), coordinating shared availability/reservations (P3.3), and reporting/managing environment incidents to closure (P3.4).
- **Q8:** Valid assessment evidence does not mean 'positive compliance.' An interview confirming that engineers are unaware of any test policy directly proves PA 2.1 G1 (especially P1.3 distribution) is not satisfied.
