# Java to C# test migration

**Updated** — December 9, 2026

Each milestone must migrate the relevant Java assertions at their layer and add integration evidence for the C# entry points. Java suites were kept through coexistence and retired in C18; their source is preserved at `archive/java-backend` (`68646e4`). The active suites are C#, Jest and headed Playwright. Track scenario equivalence and justified differences rather than matching only test counts.

| Java suite or layer | C# destination | Milestone | Status |
|---|---|---|---|
| JwtTokenProviderTest | AuthCompatibilityTests | C05 | Migrated generation, subject parsing, valid and malformed token behavior; added cross-language, wrong-key, expiry, and key-size checks |
| BCryptPasswordEncoder behavior used by AuthController | AuthCompatibilityTests with Java fixtures | C05 | Verified 2a/2b/2y prefixes, Unicode, 72-byte values, wrong passwords; new password hashing rejects inputs above 72 UTF-8 bytes |
| ModelPojoTests | PersistenceTests | C04 / feature chunks | Persistence and relationship assertions covered; Java Lombok builder/toString implementation details have no C# equivalent |
| AuthControllerTest | AuthHttpTests and future approval/recovery tests | C06, C07, C11 | Registration/login migrated in C06 and approval in C07; recovery remains deferred; RecoveryBoundaryTests verify old endpoints cannot change credentials/status |
| AdminControllerTest | AdminHttpTests | C07 | Migrated lists, password redaction, ID approval, missing users, role denial, and current-account enforcement |
| TodoRequestTest and TodoRequestEqualityTest | TodoHttpTests request serialization and field assertions | C08 | Migrated meaningful nullable/request field semantics; Lombok implementation checks replaced by wire and value assertions |
| TodoServiceTest | TodoServiceTests | C08, C10 | Creation/indexing/tag normalization/owned deletion migrated in C08; reorder migrated in C10 |
| TodoControllerTest | TodoHttpTests | C08, C10 | CRUD migrated in C08; reorder authorization, no-op, persistence, and invalid-request cases migrated in C10 |
| TagControllerTest | TagHttpTests | C09 | Migrated blank/missing search, aliases, matching, sorting, and limits |
| TodoIntegrationTest | AuthHttpTests, AdminHttpTests, TodoHttpTests, ReorderTests, and headed checks | C06–C10, C15 | Auth, approval, CRUD, ownership, tags, ordering and history have migrated evidence; C15 native Java and C# suites, Jest, and 37 active C# API/UI checks pass; C16 Java → C# → Java frontend/data rehearsal passed |
| TodoUpdateTagsIntegrationTest | TagHttpTests association lifecycle | C09 | Migrated replace/reuse/repeat/omit/clear behavior and join persistence |
| PushNotificationControllerTest | PushTests | C12 | Migrated owned lifecycle, validation, redaction, and anonymous responses |
| PushNotificationServiceTest, PushNotificationServiceTests, PushNotificationExtraTests | PushTests and reminder tests | C12, C13 | Subscription/transport migrated in C12. ReminderTests migrate due/future/missing-user/success/failure/expired/retry/concurrency/cancellation cases in C13; live receipt verified in headed Chrome after enabling browser background networking |
| DbHealthControllerTest | FoundationTests | C14 / C15 | Migrated anonymous success and database failure; C# failure uses sanitized HTTP 503 |
| TestConfig and test-data resources | Per-test host/database factories and fixtures | All chunks | Isolated hosts/fixtures established; C14 final-state reset/isolation and C16 separate-store rollback passed; recovery fixtures remain deferred |
| Jest and Playwright | Existing suites against explicitly selected Java or C# host | Feature chunks / C15 | Retained with explicit backend selection and separate reports; C15 Java/Jest and active C# acceptance passed |

For each migrated suite, record source scenarios, target tests, intentional differences, executed revision, results, and missing coverage in the review ledger. A milestone remains verification pending if required layer scenarios are unimplemented or unexecuted.

## C05 fixture provenance

The active fixture is `todo-backend-dotnet/tests/TodoBackend.Tests/Fixtures/auth-compatibility.json`. Its language-neutral filename and test names preserve the same BCrypt/HS512 cases; its bytes are unchanged from the migration baseline. Historical generator details are recorded here rather than in active code or filenames.

The synthetic fixture file is generated with Spring Security Crypto 6.3.0 BCryptPasswordEncoder at work factor 4 and JJWT 0.11.5 using the repository's existing dependencies. It contains public test credentials and a public test signing key. Production code never loads it.

The Java token uses HS512 with a Base64-decoded 64-byte key, subject fixture-user, role USER, and status ACTIVE. The fixture expires in 2100. C# token validation rejects expired tokens and wrong signatures. A separate local reciprocal probe verified a C# token with JJWT 0.11.5. New accounts in the memory-only C# runtime require registration and approval, even if an old Java token has a valid signature.

## Retirement boundary

C18 removes Java test execution and its Maven dependencies from the active repository. The mapping above remains a provenance/scenario record. Cross-language BCrypt/JWT fixture tests remain valuable C# contract checks and require no Java installation. The three-phase C16 browser rehearsal and the two Java scheduler-toggle tests are historical at `archive/java-backend`; they are not silently rediscovered or run after retirement. C# FinalLifecycleTests retain in-memory reset/isolation evidence, while RecoveryBoundaryTests cover the deliberately absent recovery routes.

The full C# browser matrix retains explicit C11 fixme annotations; the existing mobile/tablet registration skips also remain visible. They must not be counted as passes or as proof of full recovery/mobile approval coverage.
