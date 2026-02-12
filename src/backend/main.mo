import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile type as required by frontend
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Lead types and statuses
  public type LoanType = {
    #personal;
    #business;
    #emergency;
    #debtConsolidation;
  };

  public type LeadStatus = {
    #new;
    #contacted;
    #closed;
  };

  public type Lead = {
    id : Nat;
    createdAt : Int;
    fullName : Text;
    phone : Text;
    email : ?Text;
    loanType : LoanType;
    amount : ?Nat;
    message : ?Text;
    status : LeadStatus;
  };

  // Stable storage for leads
  var nextLeadId = 0;
  let leads = Map.empty<Nat, Lead>();

  module Lead {
    public func compareByCreatedAt(a : Lead, b : Lead) : Order.Order {
      Int.compare(b.createdAt, a.createdAt);
    };
  };

  // Create new lead - PUBLIC (no authentication required for lead submission)
  public shared ({ caller }) func createLead(
    fullName : Text,
    phone : Text,
    email : ?Text,
    loanType : LoanType,
    amount : ?Nat,
    message : ?Text,
  ) : async Nat {
    let lead : Lead = {
      id = nextLeadId;
      createdAt = Time.now();
      fullName;
      phone;
      email;
      loanType;
      amount;
      message;
      status = #new;
    };

    leads.add(nextLeadId, lead);
    nextLeadId += 1;
    lead.id;
  };

  // Get leads count - ADMIN ONLY
  public query ({ caller }) func getLeadsCount() : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view leads count");
    };
    leads.size();
  };

  // Get all leads - ADMIN ONLY
  public query ({ caller }) func getAllLeads() : async [Lead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all leads");
    };

    leads.values().toArray().sort(Lead.compareByCreatedAt);
  };

  // Get paginated leads - ADMIN ONLY
  public query ({ caller }) func getPaginatedLeads(page : Nat, pageSize : Nat) : async [Lead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view leads");
    };

    let sortedLeads = leads.values().toArray().sort(Lead.compareByCreatedAt);

    let startIndex = page * pageSize;
    let endIndex = Nat.min((page + 1) * pageSize, sortedLeads.size());

    if (startIndex >= sortedLeads.size()) {
      return [];
    };

    Array.tabulate(
      endIndex - startIndex,
      func(i) { sortedLeads[startIndex + i] },
    );
  };

  // Get leads by status - ADMIN ONLY
  public query ({ caller }) func getLeadsByStatus(status : LeadStatus) : async [Lead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view leads with this status");
    };

    let filteredLeads = leads.values().filter(
      func(l) { l.status == status }
    );
    filteredLeads.toArray().sort(Lead.compareByCreatedAt);
  };

  // Get single lead by ID - ADMIN ONLY
  public query ({ caller }) func getLeadById(id : Nat) : async ?Lead {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view leads");
    };
    leads.get(id);
  };

  // Update lead status - ADMIN ONLY
  public shared ({ caller }) func updateLeadStatus(id : Nat, newStatus : LeadStatus) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update leads");
    };

    switch (leads.get(id)) {
      case (null) { Runtime.trap("Lead not found") };
      case (?lead) {
        let updatedLead = {
          lead with status = newStatus
        };
        leads.add(id, updatedLead);
      };
    };
  };

  // Delete lead - ADMIN ONLY
  public shared ({ caller }) func deleteLead(id : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete leads");
    };

    if (leads.containsKey(id)) {
      leads.remove(id);
    } else {
      Runtime.trap("Lead not found");
    };
  };

  // Search leads - ADMIN ONLY
  public query ({ caller }) func searchLeads(
    searchQuery : Text,
    searchBy : Text,
  ) : async [Lead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can search leads");
    };

    let filtered = switch (searchBy) {
      case ("phone") {
        leads.values().filter(
          func(lead) {
            lead.phone.toLower().contains(#text(searchQuery.toLower()));
          }
        );
      };
      case ("email") {
        leads.values().filter(
          func(lead) {
            switch (lead.email) {
              case (null) { false };
              case (?email) { email.toLower().contains(#text(searchQuery.toLower())) };
            };
          }
        );
      };
      case (_) {
        leads.values().filter(
          func(lead) {
            lead.fullName.toLower().contains(#text(searchQuery.toLower()));
          }
        );
      };
    };
    filtered.toArray().sort(Lead.compareByCreatedAt);
  };

  // Filter leads by creation date range - ADMIN ONLY
  public query ({ caller }) func getLeadsByDateRange(startTimestamp : Int, endTimestamp : Int) : async [Lead] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can filter by date range");
    };

    let filtered = leads.values().filter(
      func(lead) {
        lead.createdAt >= startTimestamp and lead.createdAt <= endTimestamp
      }
    );
    filtered.toArray().sort(Lead.compareByCreatedAt);
  };
};
