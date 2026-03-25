import Map "mo:core/Map";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Float "mo:core/Float";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type UserRole = AccessControl.UserRole;

  // ─── User Profile ───────────────────────────────────────────────────────────
  public type UserProfile = { name : Text };

  // ─── Inventory (Store) ───────────────────────────────────────────────────────

  // V0 – original, no srReceivedDate
  type InventoryItemV0 = {
    id : Nat;
    modelName : Text;
    imei : Text;
    serialNumber : Text;
    inwardDate : Time.Time;
    status : { #inStock; #sold; #returnInitiated };
    srNumber : ?Text;
    costPrice : ?Float;
    salePrice : ?Float;
    addedBy : Principal;
    notes : ?Text;
  };

  // V1 – added srReceivedDate
  type InventoryItemV1 = {
    id : Nat;
    modelName : Text;
    imei : Text;
    serialNumber : Text;
    inwardDate : Time.Time;
    status : { #inStock; #sold; #returnInitiated };
    srNumber : ?Text;
    srReceivedDate : ?Time.Time;
    costPrice : ?Float;
    salePrice : ?Float;
    addedBy : Principal;
    notes : ?Text;
  };

  // Current – added staffName + returnCompleted status
  public type InventoryItemStatus = {
    #inStock;
    #sold;
    #returnInitiated;
    #returnCompleted;
  };

  public type InventoryItem = {
    id : Nat;
    modelName : Text;
    imei : Text;
    serialNumber : Text;
    inwardDate : Time.Time;
    status : InventoryItemStatus;
    srNumber : ?Text;
    srReceivedDate : ?Time.Time;
    staffName : Text;
    costPrice : ?Float;
    salePrice : ?Float;
    addedBy : Principal;
    notes : ?Text;
  };

  public type InventoryItemInput = {
    modelName : Text;
    imei : Text;
    serialNumber : Text;
    inwardDate : Time.Time;
    status : InventoryItemStatus;
    srNumber : ?Text;
    srReceivedDate : ?Time.Time;
    staffName : Text;
    costPrice : ?Float;
    salePrice : ?Float;
    notes : ?Text;
  };

  public type InventoryItemUpdate = {
    modelName : ?Text;
    imei : ?Text;
    serialNumber : ?Text;
    inwardDate : ?Time.Time;
    status : ?InventoryItemStatus;
    srNumber : ?Text;
    srReceivedDate : ?Time.Time;
    staffName : ?Text;
    costPrice : ?Float;
    salePrice : ?Float;
    notes : ?Text;
  };

  public type InventoryStats = {
    inStockCount : Nat;
    soldCount : Nat;
    returnInitiatedCount : Nat;
    returnCompletedCount : Nat;
  };

  public type SalesSummary = {
    totalItemsSold : Nat;
    totalRevenue : Float;
    totalProfit : Float;
  };

  // ─── Service Centre (Parts) ──────────────────────────────────────────────────

  public type PartStatus = { #inStock; #sold };

  public type DamagedStatus = {
    #takenByCustomer;
    #inStockDamaged;
    #sentForDisposal;
  };

  public type ServiceCentreItem = {
    id : Nat;
    date : Time.Time;
    model : Text;
    partName : Text;
    partCode : Text;
    purchaseDate : Time.Time;
    status : PartStatus;
    invoiceNo : ?Text;
    invoiceDate : ?Time.Time;
    staffName : Text;
    damagedStatus : ?DamagedStatus;
    disposalDate : ?Time.Time;
    addedBy : Principal;
  };

  public type ServiceCentreItemInput = {
    date : Time.Time;
    model : Text;
    partName : Text;
    partCode : Text;
    purchaseDate : Time.Time;
    status : PartStatus;
    invoiceNo : ?Text;
    invoiceDate : ?Time.Time;
    staffName : Text;
    damagedStatus : ?DamagedStatus;
    disposalDate : ?Time.Time;
  };

  public type ServiceCentreItemUpdate = {
    date : ?Time.Time;
    model : ?Text;
    partName : ?Text;
    partCode : ?Text;
    purchaseDate : ?Time.Time;
    status : ?PartStatus;
    invoiceNo : ?Text;
    invoiceDate : ?Time.Time;
    staffName : ?Text;
    damagedStatus : ?DamagedStatus;
    disposalDate : ?Time.Time;
  };

  public type ServiceCentreStats = {
    inStockCount : Nat;
    soldCount : Nat;
    damagedCount : Nat;
  };

  // ─── User Info ───────────────────────────────────────────────────────────────
  public type UserInfo = {
    principal : Principal;
    role : UserRole;
    profile : ?UserProfile;
  };

  // ─── Stable Storage ──────────────────────────────────────────────────────────

  var nextInventoryItemId = 1;
  var nextServiceCentreItemId = 1;

  // Legacy stable stores – kept for migration only, do not write new data here
  let items = Map.empty<Nat, InventoryItemV0>();     // V0
  let itemsV1 = Map.empty<Nat, InventoryItemV1>();   // V1
  // Current store
  let itemsV2 = Map.empty<Nat, InventoryItem>();     // V2 (current)

  let serviceCentreItems = Map.empty<Nat, ServiceCentreItem>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ─── Migration ───────────────────────────────────────────────────────────────

  system func postupgrade() {
    // V0 -> V1 (legacy path, only if V1 empty)
    if (itemsV1.size() == 0 and items.size() > 0) {
      for ((k, v) in items.entries()) {
        itemsV1.add(k, {
          id = v.id;
          modelName = v.modelName;
          imei = v.imei;
          serialNumber = v.serialNumber;
          inwardDate = v.inwardDate;
          status = v.status;
          srNumber = v.srNumber;
          srReceivedDate = null;
          costPrice = v.costPrice;
          salePrice = v.salePrice;
          addedBy = v.addedBy;
          notes = v.notes;
        });
        if (v.id >= nextInventoryItemId) {
          nextInventoryItemId := v.id + 1;
        };
      };
    };

    // V1 -> V2 (migrate to add staffName)
    if (itemsV2.size() == 0 and itemsV1.size() > 0) {
      for ((k, v) in itemsV1.entries()) {
        let migratedStatus : InventoryItemStatus = switch (v.status) {
          case (#inStock) #inStock;
          case (#sold) #sold;
          case (#returnInitiated) #returnInitiated;
        };
        itemsV2.add(k, {
          id = v.id;
          modelName = v.modelName;
          imei = v.imei;
          serialNumber = v.serialNumber;
          inwardDate = v.inwardDate;
          status = migratedStatus;
          srNumber = v.srNumber;
          srReceivedDate = v.srReceivedDate;
          staffName = "";
          costPrice = v.costPrice;
          salePrice = v.salePrice;
          addedBy = v.addedBy;
          notes = v.notes;
        });
        if (v.id >= nextInventoryItemId) {
          nextInventoryItemId := v.id + 1;
        };
      };
    };
  };

  // ─── User Profile ────────────────────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func listUsers() : async [UserInfo] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized");
    };
    let users = Map.empty<Principal, UserInfo>();
    for ((principal, profile) in userProfiles.entries()) {
      let role = AccessControl.getUserRole(accessControlState, principal);
      users.add(principal, { principal; role; profile = ?profile });
    };
    users.values().toArray();
  };

  public shared ({ caller }) func changeUserRole(user : Principal, role : UserRole) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized");
    };
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  // ─── Store: Inventory CRUD ───────────────────────────────────────────────────

  public shared ({ caller }) func addInventoryItem(input : InventoryItemInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let newItem : InventoryItem = {
      id = nextInventoryItemId;
      modelName = input.modelName;
      imei = input.imei;
      serialNumber = input.serialNumber;
      inwardDate = input.inwardDate;
      status = input.status;
      srNumber = input.srNumber;
      srReceivedDate = input.srReceivedDate;
      staffName = input.staffName;
      costPrice = input.costPrice;
      salePrice = input.salePrice;
      addedBy = caller;
      notes = input.notes;
    };
    itemsV2.add(nextInventoryItemId, newItem);
    let itemId = nextInventoryItemId;
    nextInventoryItemId += 1;
    itemId;
  };

  public shared ({ caller }) func updateInventoryItem(id : Nat, update : InventoryItemUpdate) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (itemsV2.get(id)) {
      case (?item) {
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        if (not isAdmin) {
          if (update.modelName != null or update.imei != null or
              update.serialNumber != null or update.inwardDate != null or
              update.costPrice != null or update.salePrice != null or update.notes != null) {
            Runtime.trap("Unauthorized: Staff can only update status and SR fields");
          };
        };
        let updatedItem : InventoryItem = {
          id = item.id;
          modelName = switch (update.modelName) { case (?v) v; case null item.modelName };
          imei = switch (update.imei) { case (?v) v; case null item.imei };
          serialNumber = switch (update.serialNumber) { case (?v) v; case null item.serialNumber };
          inwardDate = switch (update.inwardDate) { case (?v) v; case null item.inwardDate };
          status = switch (update.status) { case (?v) v; case null item.status };
          srNumber = switch (update.srNumber) { case (?v) ?v; case null item.srNumber };
          srReceivedDate = switch (update.srReceivedDate) { case (?v) ?v; case null item.srReceivedDate };
          staffName = switch (update.staffName) { case (?v) v; case null item.staffName };
          costPrice = switch (update.costPrice) { case (?v) ?v; case null item.costPrice };
          salePrice = switch (update.salePrice) { case (?v) ?v; case null item.salePrice };
          addedBy = item.addedBy;
          notes = switch (update.notes) { case (?v) ?v; case null item.notes };
        };
        itemsV2.add(id, updatedItem);
      };
      case null { Runtime.trap("Inventory item not found") };
    };
  };

  public shared ({ caller }) func deleteInventoryItem(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized");
    };
    if (not itemsV2.containsKey(id)) { Runtime.trap("Inventory item not found") };
    itemsV2.remove(id);
  };

  public query ({ caller }) func getInventoryItem(id : Nat) : async InventoryItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (itemsV2.get(id)) {
      case (?item) item;
      case null { Runtime.trap("Inventory item not found") };
    };
  };

  public query ({ caller }) func getAllInventoryItems() : async [InventoryItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    itemsV2.values().toArray().sort(func(a, b) { Nat.compare(a.id, b.id) });
  };

  public query ({ caller }) func getInventoryItemsByStatus(status : InventoryItemStatus) : async [InventoryItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    itemsV2.values().toArray().filter(func(item) { item.status == status });
  };

  public query ({ caller }) func getPendingSRItems() : async [InventoryItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    itemsV2.values().toArray().filter(
      func(item) { item.status == #returnInitiated and item.srNumber == null }
    );
  };

  public query ({ caller }) func getInventoryItemsByDateRange(startDate : Time.Time, endDate : Time.Time) : async [InventoryItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    itemsV2.values().toArray().filter(
      func(item) { item.inwardDate >= startDate and item.inwardDate <= endDate }
    );
  };

  public query ({ caller }) func getAgingOfInventoryItems() : async [(InventoryItem, Int)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    itemsV2.values().toArray().map(
      func(item) { (item, (now - item.inwardDate) / (1_000_000_000 * 60 * 60 * 24)) }
    );
  };

  public query ({ caller }) func getInventoryStats() : async InventoryStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    var inStockCount = 0;
    var soldCount = 0;
    var returnInitiatedCount = 0;
    var returnCompletedCount = 0;
    for (item in itemsV2.values()) {
      switch (item.status) {
        case (#inStock) { inStockCount += 1 };
        case (#sold) { soldCount += 1 };
        case (#returnInitiated) { returnInitiatedCount += 1 };
        case (#returnCompleted) { returnCompletedCount += 1 };
      };
    };
    { inStockCount; soldCount; returnInitiatedCount; returnCompletedCount };
  };

  public query ({ caller }) func getSalesSummary(startDate : Time.Time, endDate : Time.Time) : async SalesSummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    var totalItemsSold = 0;
    var totalRevenue : Float = 0.0;
    var totalProfit : Float = 0.0;
    for (item in itemsV2.values()) {
      if (item.status == #sold and item.inwardDate >= startDate and item.inwardDate <= endDate) {
        totalItemsSold += 1;
        switch (item.salePrice) { case (?p) { totalRevenue += p }; case null {} };
        switch (item.costPrice, item.salePrice) {
          case (?c, ?s) { totalProfit += (s - c) }; case _ {};
        };
      };
    };
    { totalItemsSold; totalRevenue; totalProfit };
  };

  // ─── Service Centre CRUD ─────────────────────────────────────────────────────

  public shared ({ caller }) func addServiceCentreItem(input : ServiceCentreItemInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let newItem : ServiceCentreItem = {
      id = nextServiceCentreItemId;
      date = input.date;
      model = input.model;
      partName = input.partName;
      partCode = input.partCode;
      purchaseDate = input.purchaseDate;
      status = input.status;
      invoiceNo = input.invoiceNo;
      invoiceDate = input.invoiceDate;
      staffName = input.staffName;
      damagedStatus = input.damagedStatus;
      disposalDate = input.disposalDate;
      addedBy = caller;
    };
    serviceCentreItems.add(nextServiceCentreItemId, newItem);
    let itemId = nextServiceCentreItemId;
    nextServiceCentreItemId += 1;
    itemId;
  };

  public shared ({ caller }) func updateServiceCentreItem(id : Nat, update : ServiceCentreItemUpdate) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (serviceCentreItems.get(id)) {
      case (?item) {
        let updatedItem : ServiceCentreItem = {
          id = item.id;
          date = switch (update.date) { case (?v) v; case null item.date };
          model = switch (update.model) { case (?v) v; case null item.model };
          partName = switch (update.partName) { case (?v) v; case null item.partName };
          partCode = switch (update.partCode) { case (?v) v; case null item.partCode };
          purchaseDate = switch (update.purchaseDate) { case (?v) v; case null item.purchaseDate };
          status = switch (update.status) { case (?v) v; case null item.status };
          invoiceNo = switch (update.invoiceNo) { case (?v) ?v; case null item.invoiceNo };
          invoiceDate = switch (update.invoiceDate) { case (?v) ?v; case null item.invoiceDate };
          staffName = switch (update.staffName) { case (?v) v; case null item.staffName };
          damagedStatus = switch (update.damagedStatus) { case (?v) ?v; case null item.damagedStatus };
          disposalDate = switch (update.disposalDate) { case (?v) ?v; case null item.disposalDate };
          addedBy = item.addedBy;
        };
        serviceCentreItems.add(id, updatedItem);
      };
      case null { Runtime.trap("Service centre item not found") };
    };
  };

  public shared ({ caller }) func deleteServiceCentreItem(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized");
    };
    if (not serviceCentreItems.containsKey(id)) { Runtime.trap("Service centre item not found") };
    serviceCentreItems.remove(id);
  };

  public query ({ caller }) func getServiceCentreItem(id : Nat) : async ServiceCentreItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    switch (serviceCentreItems.get(id)) {
      case (?item) item;
      case null { Runtime.trap("Service centre item not found") };
    };
  };

  public query ({ caller }) func getAllServiceCentreItems() : async [ServiceCentreItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    serviceCentreItems.values().toArray().sort(func(a, b) { Nat.compare(a.id, b.id) });
  };

  public query ({ caller }) func getServiceCentreItemsByStatus(status : PartStatus) : async [ServiceCentreItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    serviceCentreItems.values().toArray().filter(func(item) { item.status == status });
  };

  public query ({ caller }) func getServiceCentreStats() : async ServiceCentreStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    var inStockCount = 0;
    var soldCount = 0;
    var damagedCount = 0;
    for (item in serviceCentreItems.values()) {
      switch (item.status) {
        case (#inStock) { inStockCount += 1 };
        case (#sold) { soldCount += 1 };
      };
      switch (item.damagedStatus) {
        case (?_) { damagedCount += 1 };
        case null {};
      };
    };
    { inStockCount; soldCount; damagedCount };
  };

  public query ({ caller }) func getServiceCentreAgingItems() : async [(ServiceCentreItem, Int)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized");
    };
    let now = Time.now();
    serviceCentreItems.values().toArray().map(
      func(item) { (item, (now - item.purchaseDate) / (1_000_000_000 * 60 * 60 * 24)) }
    );
  };
};
