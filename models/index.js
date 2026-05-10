const Venue = require('./Venue');
const Event = require('./Event');
const Attendee = require('./Attendee');
const Registration = require('./Registration');

// One-to-Many: Venue has many Events; Event belongs to one Venue
Venue.hasMany(Event, { foreignKey: 'venueId', onDelete: 'RESTRICT' });
Event.belongsTo(Venue, { foreignKey: 'venueId' });

// Many-to-Many: Attendee registers for many Events through Registration
Attendee.belongsToMany(Event, { through: Registration, foreignKey: 'attendeeId' });
Event.belongsToMany(Attendee, { through: Registration, foreignKey: 'eventId' });

// Direct associations for Registration queries
Registration.belongsTo(Attendee, { foreignKey: 'attendeeId' });
Registration.belongsTo(Event, { foreignKey: 'eventId' });
Attendee.hasMany(Registration, { foreignKey: 'attendeeId' });
Event.hasMany(Registration, { foreignKey: 'eventId' });

module.exports = { Venue, Event, Attendee, Registration };
