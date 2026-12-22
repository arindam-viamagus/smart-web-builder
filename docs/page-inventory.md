# Page inventory

Every page of www.sahayyafinserve.com, cloned on 2026-12-21, and what it is built from.
Addresses are the same as on the old site (without the trailing slash), so existing links keep working.

**33 pages cloned.** Content file: `content/pages/<slug>.json`.

## Home

| # | Address | Title | Blocks |
|---|---|---|---|
| 1 | `/` | Sahayya Finserve | Hero → ProductCards → BuildJourney → MediaText → EmiCalculator → MediaText → BranchMap → Faq → Cta |

## Products

| # | Address | Title | Blocks |
|---|---|---|---|
| 2 | `/loan-against-property` | Loan Against Property | PageHeader → RichText → FeatureList → Checklists → ProductCards → Cta |
| 3 | `/plot-construction` | Plot Purchase + Construction Loan | PageHeader → RichText → FeatureList → Checklists → ProductCards → Cta |
| 4 | `/construction` | Self - Construction Loan | PageHeader → RichText → FeatureList → Checklists → ProductCards → Cta |
| 5 | `/home-loan` | Home Loan | PageHeader → RichText → FeatureList → Checklists → ProductCards → Cta |

## Customers

| # | Address | Title | Blocks |
|---|---|---|---|
| 6 | `/customer-grievance` | Customer Grievance | PageHeader → Prose → Faq |
| 7 | `/flowchart-grievance-redressal-mechanism` | Customer Grievance Redressal Mechanism | PageHeader → ProcessSteps → DocumentList |
| 8 | `/customer-awareness-of-loan-repayment` | Customer Awareness of Loan Repayment | PageHeader → Prose |
| 9 | `/calculator` | Calculators | PageHeader → EmiCalculator → Prose |
| 10 | `/sahayyas-loan-emi-calculator` | Sahayya Loan EMI Calculator | PageHeader → Prose → FeatureList → EmiCalculator → Faq → Prose |
| 11 | `/sahayyas-loan-prepayment-calculator` | Sahayya Loan Prepayment Calculator | PageHeader → Prose → FeatureList → PrepaymentCalculator → Faq → Prose |
| 12 | `/sahayyas-loan-apr-calculator` | Sahayya Loan APR Calculator | PageHeader → Prose → FeatureList → AprCalculator → Faq → Prose |
| 13 | `/home-loan-prepay-calculator` | Home Loan Prepay Calculator | PageHeader → PrepaymentCalculator |

## MITC

| # | Address | Title | Blocks |
|---|---|---|---|
| 14 | `/mitc-english` | MITC English | PageHeader → LinkTabs → Prose |
| 15 | `/mitc-hindi` | MITC Hindi | PageHeader → LinkTabs → Prose |
| 16 | `/mitc-kannada` | MITC Kannada | PageHeader → LinkTabs → Prose |
| 17 | `/mitc-tamil` | MITC Tamil | PageHeader → LinkTabs → Prose |
| 18 | `/mitc-telugu` | MITC Telugu | PageHeader → LinkTabs → Prose |

## Fair Practice Code

| # | Address | Title | Blocks |
|---|---|---|---|
| 19 | `/fair-practice-code-english` | Fair Practice Code - English | PageHeader → LinkTabs → Prose |
| 20 | `/fair-practice-code-hindi` | Fair Practice Code - Hindi | PageHeader → LinkTabs → Prose |
| 21 | `/fair-practice-code-kannada` | Fair Practice Code - Kannada | PageHeader → LinkTabs → Prose |
| 22 | `/fair-practice-code-malayalam` | Fair Practice Code - Malayalam | PageHeader → LinkTabs → Prose |
| 23 | `/fair-practice-code-tamil` | Fair Practice Code - Tamil | PageHeader → LinkTabs → Prose |
| 24 | `/fair-practice-code-telugu` | Fair Practice Code - Telugu | PageHeader → LinkTabs → Prose |

## About

| # | Address | Title | Blocks |
|---|---|---|---|
| 25 | `/about-us` | Our Vision | PageHeader → RichText |
| 26 | `/investors` | Investors | PageHeader → LogoGrid |
| 27 | `/board-of-directors` | Board of Directors | PageHeader → PeopleGrid |
| 28 | `/our-team` | Team | PageHeader → PeopleGrid |
| 29 | `/investor-relations` | Investor Relations | PageHeader → DocumentList |

## Contact and legal

| # | Address | Title | Blocks |
|---|---|---|---|
| 30 | `/contact` | Contact | PageHeader → Prose → ContactDetails → ContactForm → BranchLocator |
| 31 | `/policies` | Policies & Agreements | PageHeader → DocumentList |
| 32 | `/privacy-policy` | Privacy Policy | PageHeader → Prose |
| 33 | `/terms-of-use` | Terms Of Use | PageHeader → Prose |

## Not cloned

| Old address | Why |
|---|---|
| `/services/home-loan`, `/services/loan-against-property` | Leftover theme demo pages (placeholder text). Not linked from the site; the real pages are `/home-loan` and `/loan-against-property`. |
| `/services/` | Empty theme index page. |
| `/author/webr-admin/` | WordPress author archive. |
| `/?elementskit_template=header`, `/?elementskit_template=footer` | WordPress templates; rebuilt as the site header and footer (`content/site.json`). |

## Site-wide

- Header menu, footer links, address, email and LinkedIn: `content/site.json`.
- Language switcher (Google machine translation) was left out on purpose. The official MITC and Fair Practice Code translations are kept as their own pages.

## Documents (24 files in `public/documents/`)

- `16.-Sahayya-KYC-AML-Policy-Final.pdf`
- `Code-of-Conduct-DSA.pdf`
- `Code-of-Conduct-Employee.pdf`
- `Customer-Awareness-on-Loan-Repayment.pdf`
- `Digital-Lending-Vendors-Disclosure.pdf`
- `Greiviance-Redresal-Policy.pdf`
- `Grievance-Redressal-Mechanism.pdf`
- `Interest-Rate-Policy.pdf`
- `KFS_Blank_Sahayya_05Oct2026.pdf`
- `Loan-Agreement-Oct-2026-with-KFS-Cleaned-up.pdf`
- `Loan-Application-Form-09-Oct-2026.pdf`
- `MGT-7-FY-20-21.pdf`
- `MGT-7-FY-21-22.pdf`
- `MGT-7-FY-22-23.pdf`
- `MGT-7-FY-23-24.pdf`
- `MGT-7-FY-24-25.pdf`
- `MGT-7-FY-25-26.pdf`
- `NBFC-Certificate-of-Registration.pdf`
- `POSH-Policy.pdf`
- `Policy-on-Reset-of-Floating-Interest-Rate-1.pdf`
- `Privacy-Policy.pdf`
- `Procedure-for-Return-of-Original-Movable-and-Immovable-property-documents-to-the-legal-heirs.docx`
- `Schedule-of-Charges_05Nov2026.pdf`
- `Whistle-Blower-Policy.pdf`

## Blog

- `/blog`: PageHeader → BlogList
- `/blog/how-to-get-home-loan-self-employed`: BlogPost → Faq → ProductCards → Cta (published 2026-12-22, linked from `/home-loan`)

Every post: BlogPost → (Faq) → ProductCards → Cta.

## Removed pages

- `/management-team`: a copy of Team, removed on 2026-12-22. The address redirects to `/our-team` (`next.config.ts`).

## Notes from the old site, copied as they are

- `/fair-practice-code-kannada`, `/fair-practice-code-tamil`, `/fair-practice-code-malayalam`, `/mitc-kannada` and `/mitc-tamil` contain English text on the old site, not the translation. They are copied as they are; the translated text still needs to be supplied.
- The Kannada, Tamil and Malayalam Fair Practice Code pages show an older head-office address (Malleshwaram) in the grievance section.
- Spelling in the grievance flowchart ("acknowldeged", "Compliant") is copied as it is.
