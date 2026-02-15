import Array "mo:core/Array";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";

actor {
  // Types
  type Coordinate = {
    latitude : Float;
    longitude : Float;
  };

  type Service = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    durationMinutes : Nat;
  };

  type Garage = {
    id : Nat;
    name : Text;
    address : Text;
    city : Text;
    postcode : Text;
    phone : Text;
    coordinates : Coordinate;
    services : [Service];
    openingHours : [Text];
  };

  module Garage {
    public func compareByDistance(a : (Garage, Float), b : (Garage, Float)) : Order.Order {
      Float.compare(a.1, b.1);
    };
  };

  type Booking = {
    id : Nat;
    garageId : Nat;
    serviceId : Nat;
    customerName : Text;
    customerPhone : Text;
    vehicleInfo : Text;
    preferredTime : Time.Time;
    notes : ?Text;
    status : BookingStatus;
    createdAt : Time.Time;
  };

  type BookingStatus = {
    #pending;
    #confirmed;
    #cancelled;
  };

  var nextGarageId = 3;
  var nextBookingId = 1;

  // Persistent data stores
  let garages = Map.empty<Nat, Garage>();
  let bookings = Map.empty<Nat, Booking>();

  // Seed garages data
  let seededGarages = [
    {
      id = 1;
      name = "AutoFix Garage";
      address = "123 Main St, City Center";
      city = "London";
      postcode = "EC1A 1AA";
      phone = "020 1234 5678";
      coordinates = { latitude = 51.515; longitude = -0.098 };
      services = [
        {
          id = 1;
          name = "Oil Change";
          description = "Synthetic oil change and filter replacement";
          price = 89.99;
          durationMinutes = 60;
        },
        {
          id = 2;
          name = "Brake Inspection";
          description = "Full brake system check and report";
          price = 59.99;
          durationMinutes = 45;
        },
      ];
      openingHours = [
        "Mon-Fri: 8am-6pm",
        "Sat: 9am-2pm",
        "Sun: Closed",
      ];
    },
    {
      id = 2;
      name = "Speedy Service Garage";
      address = "456 High Rd, West End";
      city = "London";
      postcode = "W1D 4UN";
      phone = "020 9876 5432";
      coordinates = { latitude = 51.512; longitude = -0.142 };
      services = [
        {
          id = 1;
          name = "MOT Test";
          description = "Full vehicle MOT test and certification";
          price = 54.99;
          durationMinutes = 90;
        },
        {
          id = 2;
          name = "Tire Replacement";
          description = "Tire change and balancing";
          price = 39.95;
          durationMinutes = 30;
        },
      ];
      openingHours = [
        "Mon-Fri: 7am-7pm",
        "Sat-Sun: 8am-4pm",
      ];
    },
  ];

  // Initialize garages
  for (garage in seededGarages.values()) {
    garages.add(garage.id, garage);
  };

  // Distance calculation (Haversine formula helpers)
  let earthRadiusKm = 6371.0;

  func toRadians(degrees : Float) : Float {
    degrees * 3.1415926535 / 180.0;
  };

  func calculateDistance(coord1 : Coordinate, coord2 : Coordinate) : Float {
    let dLat = toRadians(coord2.latitude - coord1.latitude);
    let dLon = toRadians(coord2.longitude - coord1.longitude);

    let lat1Rad = toRadians(coord1.latitude);
    let lat2Rad = toRadians(coord2.latitude);

    let a = (Float.sin(dLat / 2.0)) ** 2.0
      + Float.sin(dLon / 2.0) ** 2.0 * Float.cos(lat1Rad) * Float.cos(lat2Rad);

    let c = 2.0 * Float.arctan2(Float.sqrt(a), Float.sqrt(1.0 - a));

    earthRadiusKm * c;
  };

  // External data request functions (to be implemented in TypeScript)
  public type Coordinates = {
    latitude : Float;
    longitude : Float;
  };

  public shared ({ caller }) func fetchCoordinatesForPostcode(_postcode : Text) : async Coordinates {
    Runtime.trap("Auto-generated external data request function. This MUST be implemented in TypeScript");
  };

  // Public API
  public query ({ caller }) func searchGaragesByLocation(
    cityOrPostcode : Text,
    searchTerm : ?Text,
    currentCoordinates : ?Coordinate,
  ) : async [(Garage, Float)] {
    // Step 1: Filter by city/postcode
    let filteredByLocation = garages.values().toArray().filter(
      func(g) { g.city.contains(#text(cityOrPostcode)) or g.postcode.contains(#text(cityOrPostcode)) }
    );

    // Step 2: Optionally filter by search term
    let filteredBySearchTerm = switch (searchTerm) {
      case (null) { filteredByLocation };
      case (?term) {
        filteredByLocation.filter(
          func(g) { g.name.contains(#text(term)) } // Search by garage name
        );
      };
    };

    // Step 3: Calculate distances if coordinates are available
    switch (currentCoordinates) {
      case (null) {
        // No coordinates, return with distance 0
        filteredBySearchTerm.map(func(g) { (g, 0.0) });
      };
      case (?coords) {
        let resultsWithDistance = filteredBySearchTerm.map(
          func(g) { (g, calculateDistance(coords, g.coordinates)) }
        );

        // Step 4: Sort by distance
        resultsWithDistance.sort(Garage.compareByDistance);
      };
    };
  };

  public query ({ caller }) func getGarageDetails(garageId : Nat) : async Garage {
    switch (garages.get(garageId)) {
      case (null) { Runtime.trap("Garage not found") };
      case (?garage) { garage };
    };
  };

  public shared ({ caller }) func createBooking(
    garageId : Nat,
    serviceId : Nat,
    customerName : Text,
    customerPhone : Text,
    vehicleInfo : Text,
    preferredTime : Time.Time,
    notes : ?Text,
  ) : async Nat {
    // Validate garage/service
    switch (garages.get(garageId)) {
      case (null) { Runtime.trap("Garage not found") };
      case (?garage) {
        let service = garage.services.find(func(s) { s.id == serviceId });
        switch (service) {
          case (null) { Runtime.trap("Service not found") };
          case (_) {};
        };
      };
    };

    let booking : Booking = {
      id = nextBookingId;
      garageId;
      serviceId;
      customerName;
      customerPhone;
      vehicleInfo;
      preferredTime;
      notes;
      status = #pending;
      createdAt = Time.now();
    };

    bookings.add(booking.id, booking);
    nextBookingId += 1;
    booking.id;
  };

  public query ({ caller }) func getBooking(bookingId : Nat) : async Booking {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) { booking };
    };
  };

  public query ({ caller }) func getBookingStatus(bookingId : Nat) : async BookingStatus {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) { booking.status };
    };
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    bookings.values().toArray();
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : BookingStatus) : async () {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        let updatedBooking = { booking with status };
        bookings.add(bookingId, updatedBooking);
      };
    };
  };
};
