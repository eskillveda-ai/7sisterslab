# MR Booking Agent: Design and Requirements

**Author:** Manus AI  
**Status:** Architecture and requirements specification  
**Target channels:** Facebook Messenger and Instagram Direct  
**Calendar account:** `sujeetpandey502@gmail.com` (Dr. Dinesh Agarwal Clinic)

## 1. Executive summary

The MR Booking Agent should be implemented as an event-driven service, not as a scheduled task that periodically checks for messages. A public Meta webhook receives Messenger and Instagram events when a requester starts a conversation through the Facebook Page’s **Book Now** entry point. The booking agent validates the Indian Standard Time (IST) booking window, guides the requester through a multi-step conversation, checks Google Calendar for an existing appointment during the current month, and creates a calendar event only when the request is eligible.

The MCP connector should provide configuration, diagnostics, and operational tools for Manus. The MCP connector should not be the only message receiver. The Meta webhook service must remain available continuously, while the booking rules determine whether the conversation is active at a particular time.

> **Core distinction:** The MCP connector manages and controls the agent. The Meta webhook receives Messenger and Instagram events. A scheduled task alone cannot reliably replace the webhook.

## 2. Target user experience

The Facebook Page should expose a **Book Now** button that opens a Messenger conversation or a supported appointment experience. Instagram Direct should be supported when the Instagram professional account is connected to the same Meta business setup.

The agent should process a request only when the requester sends the keyword `BOOK` during the allowed booking window. The keyword comparison should be case-insensitive and should ignore leading and trailing spaces.

The intended conversation is:

```text
Book Now or new message
        ↓
Check current IST time
        ↓
Require BOOK during the allowed window
        ↓
Confirm that the request is for MR, not a patient appointment
        ↓
Collect preferred language
        ↓
Collect full name
        ↓
Collect company name
        ↓
Display available calendar slots
        ↓
Collect and review the selected slot
        ↓
Check for an existing appointment during the current month
        ↓
Reject a duplicate or create a Google Calendar event
        ↓
Send the result and calendar link
```

## 3. Booking rules

| Rule | Requirement |
|---|---|
| Appointment type | Dual-category support: Medical Representative (MR) & Patient Consultation. |
| Patient fields | Collect Patient Name, Age, Gender, Phone, Email, and Slot (1:00 PM - 5:00 PM IST). |
| Timezone | `Asia/Kolkata`, commonly referred to as IST. |
| Booking window | MR: 10:00 AM - 12:00 PM IST. Patient: Available anytime. |
| Start keyword | `BOOK`, compared case-insensitively after trimming whitespace. |
| Calendar account | `sujeetpandey502@gmail.com`. |
| Conversation delivery | Non-streaming instant response delivery (no character typing delays). |
| Duplicate rule | Prevent duplicate MR bookings during current month; prevent duplicate patient bookings by email/phone. |
| Channels | Facebook Messenger, Instagram Direct, and Web Simulator. |
| Confirmation | Send confirmation only after Google Calendar event creation succeeds. |
| Calendar link | Return the actual link or event reference returned by Google Calendar; never fabricate a link. |

The exact definition of **MR** must be finalized before implementation. If MR represents a role, customer category, or specific appointment type, the agent should ask an explicit eligibility question rather than infer it from a name or message.

## 4. Conversation flow

### 4.1 Outside the booking window

When a requester sends a message outside the allowed window, the agent should respond with:

> MR appointment booking is available only between 10:00 AM and 12:00 PM IST. Please send **BOOK** during the booking window to begin.

The service should evaluate the time at message receipt. It should not rely only on a daily activation flag.

### 4.2 Start keyword

During the allowed window, the agent should begin only after receiving `BOOK`.

Suggested response:

> Welcome. This booking flow is for **MR appointments only**, not patient appointments. Please confirm that you are requesting an MR appointment.
>
> Reply with **MR appointment** to continue or **Patient appointment** if you need the patient-booking channel.

If the requester selects a patient appointment:

> This booking assistant handles MR appointments only. Please use the appropriate patient-booking channel.

### 4.3 Language selection

Suggested response:

> Please select your preferred language:
>
> 1. English  
> 2. Hindi  
> 3. Other

The supported languages must be finalized in configuration. The agent should store the selected language in the booking session.

### 4.4 Name and company

Suggested prompts:

> Please enter your full name.

> Please enter your company name.

The service should store the values as `full_name` and `company_name`. If reliable text classification is not available, the agent can require structured prefixes such as `NAME:` and `COMPANY:`.

### 4.5 Slot selection

The agent should query Google Calendar and display only free slots within the booking window. A recommended initial configuration is:

- Appointment duration: 30 minutes.
- Slot interval: 30 minutes.
- Candidate start times: 10:00, 10:30, 11:00, and 11:30 IST.
- Calendar timezone: `Asia/Kolkata`.

Suggested response:

> Please select an available slot:
>
> 1. 10:00 AM IST  
> 2. 10:30 AM IST  
> 3. 11:00 AM IST  
> 4. 11:30 AM IST

The service must recheck slot availability immediately before creating the event because another booking may have occupied the slot after it was displayed.

### 4.6 Review and confirmation

Before creating the calendar event, the agent should display a review:

> Please confirm your booking details:
>
> - Type: MR appointment
> - Language: [language]
> - Name: [name]
> - Company: [company]
> - Time: [date and time] IST
>
> Reply **CONFIRM** to continue or **EDIT** to change a detail.

The agent must not create an event before receiving confirmation unless an explicitly configured no-confirmation mode is later approved.

### 4.7 Existing current-month appointment

The agent should search the selected calendar for an existing appointment during the current calendar month. The preferred matching identifiers are:

1. A stable Messenger sender ID or Instagram-scoped sender ID.
2. Email address, if collected.
3. Phone number, if collected.
4. Full name plus company as a fallback.

Name-only matching is unsafe because different Accounts Center accounts can have the same name.

If a duplicate is found:

> An MR appointment already exists for you during the current month. A second appointment cannot be confirmed at this time.

### 4.8 Successful confirmation

After successful calendar creation:

> Your MR appointment is confirmed.
>
> - Name: [name]
> - Company: [company]
> - Language: [language]
> - Time: [date and time] IST
>
> Calendar invitation: [calendar link]

The service must not claim confirmation if calendar creation fails.

## 5. System architecture

```text
┌────────────────────────────┐
│ Facebook Page / Instagram  │
│ Book Now + messaging       │
└──────────────┬─────────────┘
               │ Meta webhook
               ▼
┌────────────────────────────┐
│ Public HTTPS webhook       │
│ - Challenge verification   │
│ - Signature verification   │
│ - Event deduplication      │
│ - Channel normalization    │
└──────────────┬─────────────┘
               ▼
┌────────────────────────────┐
│ MR Booking Agent           │
│ - Conversation state       │
│ - IST window validation     │
│ - MR validation             │
│ - Language and field input  │
│ - Slot selection            │
│ - Duplicate prevention      │
└──────────────┬─────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
┌──────────────┐  ┌──────────────┐
│ Booking DB   │  │ Google       │
│ sessions     │  │ Calendar     │
│ reservations │  │ connector    │
└──────────────┘  └──────────────┘
               │
               ▼
┌────────────────────────────┐
│ Meta Send API              │
│ Messenger / Instagram      │
└────────────────────────────┘
```

Meta’s official Messenger webhook documentation describes callbacks for messages, referrals, and appointment-booking attachments. Meta Business Suite also supports custom keyword automations, but native automations do not provide the complete stateful conversation, calendar lookup, and duplicate-prevention behavior required here. [1] [2]

## 6. MCP connector design

The MCP connector should expose management and operational tools to Manus. It should use secure server-side configuration and should not expose access tokens in tool arguments or URLs.

### 6.1 Configuration tools

```text
configure_mr_booking_agent
get_mr_booking_agent_config
update_mr_booking_agent_config
enable_mr_booking_agent
disable_mr_booking_agent
```

A configuration payload may contain:

```json
{
  "channels": ["messenger", "instagram"],
  "timezone": "Asia/Kolkata",
  "booking_window_start": "10:00",
  "booking_window_end": "12:00",
  "required_keyword": "BOOK",
  "appointment_type": "MR",
  "slot_duration_minutes": 30,
  "slot_interval_minutes": 30,
  "calendar_id": "primary",
  "duplicate_scope": "current_month"
}
```

### 6.2 Operational tools

```text
get_booking_status
get_available_slots
check_monthly_duplicate
create_booking
cancel_booking
list_pending_booking_sessions
```

### 6.3 Diagnostic tools

```text
get_meta_webhook_configuration
verify_meta_connection
verify_calendar_connection
get_recent_booking_events
```

### 6.4 MCP server responsibilities

The MCP server should:

- Provide configuration and diagnostics to Manus.
- Expose the Meta webhook endpoint.
- Store booking sessions and reservations.
- Normalize Messenger and Instagram events into one internal format.
- Send responses through Meta’s messaging APIs.
- Search Google Calendar for availability and duplicates.
- Create confirmed calendar events.
- Enforce idempotency and retry handling.
- Keep Meta and Calendar credentials in server-side secrets.

## 7. Scheduling model

The preferred model is an always-available webhook with time-window logic. The service remains online continuously, but it processes booking requests only when the current time in `Asia/Kolkata` is between 10:00 AM and 12:00 PM.

A separate daily scheduler may set an `agent_active` flag at 10:00 AM and clear it at 12:00 PM, but this flag must be a secondary control. The webhook must remain online so that outside-window messages receive the correct response and no incoming events are lost.

This design is more reliable than starting a full scheduled task each morning because Meta message delivery is event-driven and can occur at any moment.

## 8. Meta requirements

### 8.1 Business setup

The business will need:

- A Facebook Page.
- A Meta Business Portfolio.
- A connected Instagram professional account.
- A Meta developer application.
- Messenger product configuration.
- Instagram messaging configuration.
- A public HTTPS webhook URL.
- A webhook verification token.
- A Page access token.
- App ID and App Secret.

Meta app review and permission approval may be required before production use.

### 8.2 Webhook behavior

The service should support at least the following event categories, subject to the current Meta API version and channel configuration:

```text
message
messaging_postbacks
messaging_referrals
appointment_booking
message_echoes
```

The webhook must:

- Answer Meta’s verification challenge.
- Validate Meta request signatures.
- Reject unsigned or invalid requests.
- Deduplicate retried events.
- Avoid logging access tokens.
- Minimize storage of sender identifiers and message contents.

### 8.3 Book Now behavior

The Page’s **Book Now** button should be configured to open Messenger or a supported appointment experience. If Meta’s native appointment feature is used instead, the external scheduling provider may own the slot-selection and calendar-confirmation steps. If the custom agent must control the full conversation, the Book Now entry point must route the requester into a Messenger or Instagram conversation that produces webhook events.

## 9. Google Calendar requirements

The connected Google Calendar account is:

```text
sujeetpandey502@gmail.com
```

The Calendar connector supports event search, event creation, event lookup, event updates, and event deletion. The initial calendar identifier should be `primary` unless a different calendar is selected.

| Requirement | Recommended default |
|---|---|
| Calendar account | `sujeetpandey502@gmail.com` |
| Calendar | `primary` |
| Timezone | `Asia/Kolkata` |
| Appointment duration | 30 minutes |
| Slot interval | 30 minutes |
| Candidate slots | 10:00, 10:30, 11:00, 11:30 IST |
| Duplicate period | Current calendar month |
| Attendee email | Collect if calendar invitations are required |

The event should include the requester’s name, company, language, booking channel, and an internal booking reference. The service must return the actual event link or event identifier provided by Google Calendar.

## 10. Data model

### 10.1 Booking sessions

```text
session_id
channel
sender_id
page_or_instagram_account_id
state
language
full_name
company_name
selected_slot
created_at
updated_at
expires_at
```

Recommended states:

```text
STARTED
WAITING_FOR_BOOK
WAITING_FOR_MR_CONFIRMATION
WAITING_FOR_LANGUAGE
WAITING_FOR_NAME
WAITING_FOR_COMPANY
WAITING_FOR_SLOT
WAITING_FOR_CONFIRMATION
CHECKING_DUPLICATE
CONFIRMED
DUPLICATE_REJECTED
CANCELLED
EXPIRED
```

### 10.2 Bookings

```text
booking_id
session_id
channel
sender_id_hash
full_name
company_name
language
start_time
end_time
calendar_event_id
calendar_event_link
status
created_at
```

### 10.3 Idempotency records

```text
meta_event_id
received_at
processed_at
processing_status
```

Idempotency records are required because Meta may retry webhook delivery. Without them, a retry could create duplicate Calendar events.

## 11. Error handling

The agent should handle invalid input, duplicate events, expired sessions, slot collisions, and external API failures.

Examples include:

- A requester selects a slot that has become unavailable.
- Google Calendar is temporarily unavailable.
- Meta rejects an outbound message.
- A requester sends `BOOK` while another session is incomplete.
- A requester sends a message after the session expires.
- The same webhook event is received twice.

Example calendar failure response:

> I could not complete the calendar confirmation right now. Please try again during the booking window or contact the office directly.

The service should log a diagnostic reference internally while returning a simple user-facing message.

## 12. Native Meta automation versus custom agent

| Capability | Native Meta automation | Custom agent with MCP connector |
|---|---:|---:|
| Outside-hours reply | Yes | Yes |
| `BOOK` keyword trigger | Yes | Yes |
| Language selection | Basic | Yes |
| Multi-step state tracking | Limited | Yes |
| Name and company collection | Basic | Yes |
| Live Calendar slot lookup | No | Yes |
| Current-month duplicate check | No | Yes |
| Calendar event creation | Usually requires a booking provider | Yes |
| Messenger response | Yes | Yes |
| Instagram support | Depends on account/channel configuration | Yes |
| Audit logs and retries | Limited | Yes |
| Custom MR validation | Limited | Yes |

Native Meta automation can be used for a quick prototype. The full requirements require a webhook service, stateful booking logic, and Calendar integration.

## 13. Implementation phases

### Phase 1: Finalize the specification

Confirm the definition of MR, supported languages, appointment duration, slot interval, calendar identifier, required requester fields, duplicate identity rule, and working days.

### Phase 2: Configure Meta

Create or select the Meta developer app, configure Messenger and Instagram messaging, set webhook subscriptions, authorize the Page and Instagram account, and configure the Book Now entry point.

### Phase 3: Build the booking service

Implement the public webhook, signature validation, event normalization, conversation state machine, IST time validation, input collection, slot generation, duplicate prevention, idempotency, and outbound Meta messaging.

### Phase 4: Integrate Google Calendar

Implement calendar event search, free-slot calculation, duplicate checks, final availability checks, event creation, and calendar-link retrieval.

### Phase 5: Build the MCP connector

Expose configuration, status, diagnostic, and manual operational tools. Store all credentials as server-side secrets. Do not place tokens in source code, prompts, or connector URLs.

### Phase 6: Test the complete flow

Test Messenger, Instagram Direct, outside-window requests, uppercase and lowercase `BOOK`, patient rejection, duplicate current-month bookings, bookings in a different month, slot collisions, Calendar failures, Meta retries, expired sessions, and duplicate webhook delivery.

## 14. Final decisions required before implementation

| Decision | Value to finalize |
|---|---|
| Definition of MR | ______________________________ |
| Appointment duration | __________ minutes |
| Slot interval | __________ minutes |
| Supported languages | ______________________________ |
| Calendar ID | `primary` / __________________ |
| Attendee email required | Yes / No |
| Duplicate matching key | ______________________________ |
| Booking days | ______________________________ |
| Booking window | 10:00 AM–12:00 PM IST, unless changed |
| Confirmation required before event creation | Yes / No |

## 15. References

[1]: https://developers.facebook.com/documentation/business-messaging/messenger-platform/webhooks/webhook-events/messages "Meta Messenger messages Webhook Event Reference"

[2]: https://www.facebook.com/business/help/318238182723007 "Meta Business Suite Inbox automations"

[3]: https://www.facebook.com/business/help/238169006756726 "Meta Appointments on Facebook"

[4]: https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lead-ads/retrieving "Meta Retrieving Leads"
