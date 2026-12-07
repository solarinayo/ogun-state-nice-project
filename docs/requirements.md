# Requirements (from the NICE Technical Overview, Ogun Cluster)

One platform, two marketplaces (Equipment Rental and Raw Materials), one login. Goal in 5 days: a working, live version real equipment owners, suppliers and buyers can try.

## Must ship (Day 5)

- Landing page
- Register, login, roles
- Business profiles
- Equipment listings, search, filters
- Booking request, accept or reject, no overlaps
- Material listings, supplier profiles
- Quotation request and response
- Order creation and status
- User dashboard
- Admin: approve users and listings
- In-app notifications
- Mobile-responsive

## Stretch

Email notifications, user-to-user messaging, reviews and ratings, location map.

## Later releases

Payments and escrow, automated logistics, dispute management, advanced analytics, AI recommendations.

Payment and handover are arranged directly between the parties in this release. The platform tracks the transaction.

## Workflows

- Equipment booking: Pending > Accepted > Confirmed > Active > Completed (exits: Rejected, Cancelled)
- Materials: Enquiry > Quotation > Accepted > Order > Delivered (exits: Rejected, Cancelled)

## Working rules

- Daily stand-up: what I did, what I am doing, what blocks me.
- One branch per feature. Pull request reviewed by the Tech Lead before merge.
- Build only validated needs; confirm with Research and Operations before adding features.
- Load real verified equipment and supplier listings from Operations before the Day 5 demo.
- Cut scope, not quality. If time runs short, drop stretch items, never the Must Ship list.

## Definition of done

A feature is done only when the screen, API, database, validation and permissions all work.
