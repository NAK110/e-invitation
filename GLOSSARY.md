# E-invitation

A web invitation for a single event. Guests open the invitation, read the event details and send a response so the host knows the headcount.

## Language

### Event

**Event**:
The party the invitation is for, with its date, venue, theme, dress code and agenda. One deployment serves one event.
_Avoid_: Party (in code), occasion

**Agenda**:
The headline moments of the event that guests see on the invitation, not the minute-by-minute run of show.
_Avoid_: Program, schedule, run of show

**Host**:
The organizer of the event, who loads the guest list and reads the responses.
_Avoid_: Owner, organizer, admin

### People

**Guest**:
A person on the guest list who is invited to the event. One guest is one person: no plus-ones.
_Avoid_: Staff, attendee, invitee, user

**Guest list**:
The names of everyone invited, loaded by the host before the invitation goes out.
_Avoid_: Staff list, roster

**Walk-in guest**:
A guest who typed their own name because it was missing from the guest list, and whom the host has yet to review.
_Avoid_: Unknown guest, extra

### Responses

**Response**:
A guest's answer to the invitation: attending or not attending, with an optional dietary note and an optional wish. A guest has at most one response and can change it until the response deadline.
_Avoid_: RSVP (in code), registration, reply, submission

**Response deadline**:
The moment after which guests can no longer send or change a response.
_Avoid_: Cutoff, RSVP date

**Wish**:
An optional message a guest writes in their response. Only the host sees it.
_Avoid_: Comment, note, guestbook entry

**Dietary note**:
An optional free-text field in a response for food restrictions or allergies.
_Avoid_: Diet, allergy field

**No reply**:
The state of a guest on the guest list who has not sent a response.
_Avoid_: Pending, unanswered
