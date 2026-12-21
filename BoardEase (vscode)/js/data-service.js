/**
 * BoardEase Data Service
 * ----------------------
 * Single data-access layer backed by localStorage.
 * Designed so a real REST API (e.g., Spring Boot + PostgreSQL) can replace
 * these methods later without rewriting UI code.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "boardease_data_v2";
  const API_BASE = global.BOARDEASE_API_URL || "http://localhost:8080/api";
  let backendConnected = false;

  const SEED_DATA = {
    rooms: [


      /*FIRST FLOOR ROOMS */
      {
         id: "room-1",
        roomNumber: "101",
        roomType: "1F",
        description: "First floor room",
        capacity: 6,
        monthlyRate: 1500,
        status: "Available"
      },
      {
        id: "room-2",
        roomNumber: "102",
        roomType: "1F",
        description: "First floor room",
        capacity: 6,
        monthlyRate: 1500,
        status: "Available"
      },
      {
        id: "room-3",
        roomNumber: "103",
        roomType: "1F",
        description: "First floor room",
        capacity: 6,
        monthlyRate: 1500,
        status: "Available"
      },
      {
        id: "room-4",
        roomNumber: "104",
        roomType: "1F",
        description: "First floor room",
        capacity: 6,
        monthlyRate: 1500,
        status: "Unavailable"
      },

   /*SECOND FLOOR ROOMS */
       
      {
         id: "room-5",
        roomNumber: "201",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
     {
         id: "room-6",
        roomNumber: "202",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
      {
         id: "room-7",
        roomNumber: "203",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
      {
         id: "room-8",
        roomNumber: "204",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
      {
         id: "room-9",
        roomNumber: "205",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
      {
         id: "room-10",
        roomNumber: "206",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
      {
         id: "room-11",
        roomNumber: "207",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },
     {
         id: "room-12",
        roomNumber: "208",
        roomType: "2F",
        description: "Second floor room",
        capacity: 4,
        monthlyRate: 1500,
        status: "Available"
      },

      /*Extra Rooms(?) */
      {
       id: "room-13",
       roomNumber: "EXT-1",
       roomType: "EXT",
       description: "Extension room",
       capacity: 4,
       monthlyRate: 1200,
       status: "Available"
      },
      {
       id: "room-14",
       roomNumber: "EXT-2",
       roomType: "EXT",
       description: "Extension room",
       capacity: 4,
       monthlyRate: 1200,
       status: "Available"
      },
       {
       id: "room-15",
       roomNumber: "EXT-3",
       roomType: "EXT",
       description: "Extension room",
       capacity: 4,
       monthlyRate: 1200,
       status: "Available"
      }
      
    ],
     

    bedspaces: [

      /**FIRST FLOOR BEDS */      
      //*FIRST FLOOR ROOM 1: BEDS*//
      { id: "bed-1", roomId: "room-1", bedLabel: "101-B1", monthlyRate: 1500, status: "Occupied" },
      { id: "bed-2", roomId:"room-1", bedLabel:"101-B2", monthlyRate: 1500, status: "Occupied"  },
      { id: "bed-3", roomId:"room-1", bedLabel:"101-B3", monthlyRate: 1500, status: "Available"  },
      { id: "bed-4", roomId:"room-1", bedLabel:"101-B4", monthlyRate: 1500, status: "Available"  }, 
      { id: "bed-5", roomId:"room-1", bedLabel:"101-B5", monthlyRate: 1500, status: "Occupied"  },
      { id: "bed-6", roomId:"room-1", bedLabel:"101-B6", monthlyRate: 1500, status: "Available"  }, 

      /*FIRST FLOOR ROOM 2: BEDS*/
     { id: "bed-7", roomId:"room-2", bedLabel:"102-B1", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-8", roomId:"room-2", bedLabel:"102-B2", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-9", roomId:"room-2", bedLabel:"102-B3", monthlyRate: 1500, status: "Occupied"  },  
     { id: "bed-10", roomId:"room-2", bedLabel:"102-B4", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-11", roomId:"room-2", bedLabel:"102-B5", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-12", roomId:"room-2", bedLabel:"102-B6", monthlyRate: 1500, status: "Available"  },  
       
      /*FIRST FLOOR ROOM 3: BEDS*/
     { id: "bed-13", roomId:"room-3", bedLabel:"103-B1", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-14", roomId:"room-3", bedLabel:"103-B2", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-15", roomId:"room-3", bedLabel:"103-B3", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-16", roomId:"room-3", bedLabel:"103-B4", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-17", roomId:"room-3", bedLabel:"103-B5", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-18", roomId:"room-3", bedLabel:"103-B6", monthlyRate: 1500, status: "Available"  },   

      /*FIRST FLOOR ROOM 4: BEDS */
     { id: "bed-19", roomId:"room-4", bedLabel:"104-B1", monthlyRate: 1500, status: "Unavailable"  },  
     { id: "bed-20", roomId:"room-4", bedLabel:"104-B2", monthlyRate: 1500, status: "Unavailable"  },  
     { id: "bed-21", roomId:"room-4", bedLabel:"104-B3", monthlyRate: 1500, status: "Unavailable"  },  
     { id: "bed-22", roomId:"room-4", bedLabel:"104-B4", monthlyRate: 1500, status: "Unavailable"  },  
     { id: "bed-23", roomId:"room-4", bedLabel:"104-B5", monthlyRate: 1500, status: "Unavailable"  },  
     { id: "bed-24", roomId:"room-4", bedLabel:"104-B6", monthlyRate: 1500, status: "Unavailable"  }, 



      /*SECOND FLOOR BEDS */
      /*SECOND FLOOR ROOM 1 BEDS */
     { id: "bed-25", roomId:"room-5", bedLabel:"201-B1", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-26", roomId:"room-5", bedLabel:"201-B2", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-27", roomId:"room-5", bedLabel:"201-B3", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-28", roomId:"room-5", bedLabel:"201-B4", monthlyRate: 1500, status: "Available"  },  

    /*SECOND FLOOR ROOM 2 BEDS */
     { id: "bed-29", roomId:"room-6", bedLabel:"202-B1", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-30", roomId:"room-6", bedLabel:"202-B2", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-31", roomId:"room-6", bedLabel:"202-B3", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-32", roomId:"room-6", bedLabel:"202-B4", monthlyRate: 1500, status: "Available"  },  

    /*SECOND FLOOR ROOM 3 BEDS */
     { id: "bed-33", roomId:"room-7", bedLabel:"203-B1", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-34", roomId:"room-7", bedLabel:"203-B2", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-35", roomId:"room-7", bedLabel:"203-B3", monthlyRate: 1500, status: "Available"  },  
     { id: "bed-36", roomId:"room-7", bedLabel:"203-B4", monthlyRate: 1500, status: "Available"  },  

    /*SECOND FLOOR ROOM 4 BEDS */
    { id: "bed-37", roomId:"room-8", bedLabel:"204-B1", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-38", roomId:"room-8", bedLabel:"204-B2", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-39", roomId:"room-8", bedLabel:"204-B3", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-40", roomId:"room-8", bedLabel:"204-B4", monthlyRate: 1500, status: "Available"  },  

       /*SECOND FLOOR ROOM 5 BEDS */
    { id: "bed-41", roomId:"room-9", bedLabel:"205-B1", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-42", roomId:"room-9", bedLabel:"205-B2", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-43", roomId:"room-9", bedLabel:"205-B3", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-44", roomId:"room-9", bedLabel:"205-B4", monthlyRate: 1500, status: "Available"  },  

       /*SECOND FLOOR ROOM 6 BEDS */
    { id: "bed-45", roomId:"room-10", bedLabel:"206-B1", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-46", roomId:"room-10", bedLabel:"206-B2", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-47", roomId:"room-10", bedLabel:"206-B3", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-48", roomId:"room-10", bedLabel:"206-B4", monthlyRate: 1500, status: "Available"  },  

      /*SECOND FLOOR ROOM 7 BEDS */
    { id: "bed-49", roomId:"room-11", bedLabel:"207-B1", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-50", roomId:"room-11", bedLabel:"207-B2", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-51", roomId:"room-11", bedLabel:"207-B3", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-52", roomId:"room-11", bedLabel:"207-B4", monthlyRate: 1500, status: "Available"  },  
   
      /*SECOND FLOOR ROOM 8 BEDS */
    { id: "bed-53", roomId:"room-12", bedLabel:"208-B1", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-54", roomId:"room-12", bedLabel:"208-B2", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-55", roomId:"room-12", bedLabel:"208-B3", monthlyRate: 1500, status: "Available"  },  
    { id: "bed-56", roomId:"room-12", bedLabel:"208-B4", monthlyRate: 1500, status: "Available"  },  




    /*EXT ROOM BEDS */
    /*EXT ROOM 1 BEDS */
     { id: "bed-57", roomId:"room-13", bedLabel:"EXT-1-B1", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-58", roomId:"room-13", bedLabel:"EXT-1-B2", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-59", roomId:"room-13", bedLabel:"EXT-1-B3", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-60", roomId:"room-13", bedLabel:"EXT-1-B4", monthlyRate: 1200, status: "Available"  },  

    /*EXT ROOM 2 BEDS */
    { id: "bed-61", roomId:"room-14", bedLabel:"EXT-2-B1", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-62", roomId:"room-14", bedLabel:"EXT-2-B2", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-63", roomId:"room-14", bedLabel:"EXT-2-B3", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-64", roomId:"room-14", bedLabel:"EXT-2-B4", monthlyRate: 1200, status: "Available"  },  

     /*EXT ROOM 3 BEDS */
    { id: "bed-65", roomId:"room-15", bedLabel:"EXT-3-B1", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-66", roomId:"room-15", bedLabel:"EXT-3-B2", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-67", roomId:"room-15", bedLabel:"EXT-3-B3", monthlyRate: 1200, status: "Available"  },  
    { id: "bed-68", roomId:"room-15", bedLabel:"EXT-3-B4", monthlyRate: 1200, status: "Available"  }

    ],

    tenants: [
      {
        id: "ten-1",
        firstName: "Juan",
        lastName: "Dela Cruz",
        contactNumber: "0917-555-0101",
        address: "145 Mabini St., Calamba, Laguna",
        registrationDate: "2026-09-01",
        status: "Active"
      },
      {
        id: "ten-2",
        firstName: "Maria",
        lastName: "Santos",
        contactNumber: "0918-555-0102",
        address: "28 Rizal Ave., San Pablo, Laguna",
        registrationDate: "2026-09-15",
        status: "Active"
      },
      {
        id: "ten-3",
        firstName: "Carlo",
        lastName: "Reyes",
        contactNumber: "0919-555-0103",
        address: "77 Bonifacio St., Lipa, Batangas",
        registrationDate: "2026-05-10",
        status: "Inactive"
      },
      {
        id: "ten-4",
        firstName: "Bea",
        lastName: "Mendoza",
        contactNumber: "0920-555-0104",
        address: "12 Luna St., Malolos, Bulacan",
        registrationDate: "2026-10-05",
        status: "Active"
      },
      {
        id: "ten-5",
        firstName: "Mark",
        lastName: "Villanueva",
        contactNumber: "0921-555-0105",
        address: "90 Aguinaldo Hwy., Imus, Cavite",
        registrationDate: "2026-11-01",
        status: "Active"
      }
    ],
    rentals: [
      {
        id: "rent-1",
        tenantId: "ten-1",
        bedSpaceId: "bed-1",
        startDate: "2026-10-01",
        endDate: null,
        monthlyRate: 1500,
        status: "Active"
      },
      {
        id: "rent-2",
        tenantId: "ten-2",
        bedSpaceId: "bed-2",
        startDate: "2026-10-01",
        endDate: null,
        monthlyRate: 1500,
        status: "Active"
      },
      {
        id: "rent-3",
        tenantId: "ten-4",
        bedSpaceId: "bed-5",
        startDate: "2026-11-01",
        endDate: null,
        monthlyRate: 1500,
        status: "Active"
      },
      {
        id: "rent-4",
        tenantId: "ten-5",
        bedSpaceId: "bed-9",
        startDate: "2026-11-01",
        endDate: null,
        monthlyRate: 1500,
        status: "Active"
      },
      {
        id: "rent-5",
        tenantId: "ten-3",
        bedSpaceId: "bed-6",
        startDate: "2026-05-15",
        endDate: "2026-08-31",
        monthlyRate: 1500,
        status: "Ended"
      }
    ],
    payments: [
      {
        id: "pay-1",
        rentalId: "rent-1",
        tenantId: "ten-1",
        amount: 1500,
        paymentDate: "2026-10-03",
        rentalPeriod: "2026-10",
        reference: "GCASH-100231",
        remarks: "October 2026 rent - full payment"
      },
      {
        id: "pay-2",
        rentalId: "rent-1",
        tenantId: "ten-1",
        amount: 1500,
        paymentDate: "2026-11-04",
        rentalPeriod: "2026-11",
        reference: "GCASH-110442",
        remarks: "November 2026 rent - full payment"
      },
      {
        id: "pay-3",
        rentalId: "rent-1",
        tenantId: "ten-1",
        amount: 1500,
        paymentDate: "2026-12-01",
        rentalPeriod: "2026-12",
        reference: "CASH-20261201",
        remarks: "December 2026 rent - full payment"
      },
      {
        id: "pay-4",
        rentalId: "rent-2",
        tenantId: "ten-2",
        amount: 1500,
        paymentDate: "2026-10-05",
        rentalPeriod: "2026-10",
        reference: "BPI-882190",
        remarks: "October 2026 rent"
      },
      {
        id: "pay-5",
        rentalId: "rent-2",
        tenantId: "ten-2",
        amount: 1500,
        paymentDate: "2026-11-10",
        rentalPeriod: "2026-11",
        reference: "CASH-1110",
        remarks: "Partial payment for November"
      },
      {
        id: "pay-6",
        rentalId: "rent-4",
        tenantId: "ten-5",
        amount: 1500,
        paymentDate: "2026-11-02",
        rentalPeriod: "2026-11",
        reference: "MAYA-77412",
        remarks: "November 2026 rent"
      },
      {
        id: "pay-7",
        rentalId: "rent-5",
        tenantId: "ten-3",
        amount: 1500,
        paymentDate: "2026-08-30",
        rentalPeriod: "2026-08",
        reference: "CASH-0830",
        remarks: "Settled May-August 2026 balance"
      }
    ],
    users: [
      {
        id: "user-1",
        username: "admin",
        email: "admin@boardease.ph",
        password: "admin123",
        role: "admin",
        tenantId: null,
        fullName: "Elena Navarro (Owner)",
        status: "Active"
      },
      {
        id: "user-2",
        username: "juan",
        email: "juan.delacruz@boardease.ph",
        password: "tenant123",
        role: "tenant",
        tenantId: "ten-1",
        fullName: "Juan Dela Cruz",
        status: "Active"
      },
      {
        id: "user-3",
        username: "maria",
        email: "maria.santos@boardease.ph",
        password: "tenant123",
        role: "tenant",
        tenantId: "ten-2",
        fullName: "Maria Santos",
        status: "Active"
      },
      {
        id: "user-4",
        username: "carlo",
        email: "carlo.reyes@boardease.ph",
        password: "tenant123",
        role: "tenant",
        tenantId: "ten-3",
        fullName: "Carlo Reyes",
        status: "Inactive"
      },
      {
        id: "user-5",
        username: "bea",
        email: "bea.mendoza@boardease.ph",
        password: "tenant123",
        role: "tenant",
        tenantId: "ten-4",
        fullName: "Bea Mendoza",
        status: "Active"
      }
    ],
    notices: [
      {
        id: "notice-1",
        tenantId: "ten-2",
        rentalId: "rent-2",
        type: "Reminder",
        rentalPeriod: "2026-12",
        dueDate: "2026-12-25",
        amountDue: 1500,
        lateFee: 0,
        message: "Friendly reminder: Please settle your December 2026 rent on or before the due date.",
        status: "Pending",
        createdAt: "2026-12-20",
        updatedAt: "2026-12-20"
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadDb() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = clone(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      const parsed = JSON.parse(raw);
      return {
        rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
        bedspaces: Array.isArray(parsed.bedspaces) ? parsed.bedspaces : [],
        tenants: Array.isArray(parsed.tenants) ? parsed.tenants : [],
        rentals: Array.isArray(parsed.rentals) ? parsed.rentals : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
        users: Array.isArray(parsed.users) ? parsed.users : [],
        notices: Array.isArray(parsed.notices) ? parsed.notices : []
      };
    } catch (e) {
      const fallback = clone(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }
  }

  function saveDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  function generateId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function apiRequest(method, path, body) {
    const xhr = new XMLHttpRequest();
    xhr.open(method, API_BASE + path, false);
    xhr.setRequestHeader("Accept", "application/json");
    if (body !== undefined) {
      xhr.setRequestHeader("Content-Type", "application/json");
    }
    xhr.send(body !== undefined ? JSON.stringify(body) : null);

    let data = null;
    if (xhr.responseText) {
      try {
        data = JSON.parse(xhr.responseText);
      } catch (e) {
        data = null;
      }
    }

    if (xhr.status >= 200 && xhr.status < 300) {
      return data;
    }

    const message =
      (data && (data.message || data.error)) ||
      `Request failed (${xhr.status})`;
    throw new Error(message);
  }

  function mapRoomFromApi(r) {
    return {
      id: String(r.roomId),
      roomNumber: r.roomNumber,
      roomType: r.roomType || "",
      description: r.roomDescription || "",
      capacity: Number(r.roomCapacity || 1),
      monthlyRate: Number(r.monthlyRate || 0),
      status: r.roomStatus === "AVAILABLE" ? "Available" : "Unavailable"
    };
  }

  function mapBedFromApi(b) {
    let status = "Available";
    if (b.availabilityStatus === "OCCUPIED") status = "Occupied";
    else if (b.availabilityStatus === "RESERVED") status = "Unavailable";
    return {
      id: String(b.bedspaceId),
      roomId: b.room ? String(b.room.roomId) : "",
      bedLabel: b.bedspaceLabel,
      monthlyRate: Number(b.rentalRate || 0),
      status
    };
  }

  function mapTenantFromApi(t) {
    return {
      id: String(t.tenantId),
      userId: t.user ? String(t.user.userId) : null,
      firstName: t.firstName,
      lastName: t.lastName,
      contactNumber: t.contactNumber,
      address: t.address || "",
      registrationDate: t.registrationDate || "",
      status: t.tenantStatus === "ACTIVE" ? "Active" : "Inactive"
    };
  }

  function mapRentalFromApi(r) {
    return {
      id: String(r.rentalId),
      tenantId: r.tenant ? String(r.tenant.tenantId) : "",
      bedSpaceId: r.bedspace ? String(r.bedspace.bedspaceId) : "",
      startDate: r.rentalStartDate,
      endDate: r.rentalEndDate || null,
      monthlyRate: Number(r.rentalRate || 0),
      status: r.rentalStatus === "ACTIVE" ? "Active" : "Ended"
    };
  }

  function mapPaymentFromApi(p) {
    return {
      id: String(p.paymentId),
      rentalId: p.rental ? String(p.rental.rentalId) : "",
      tenantId: p.rental && p.rental.tenant ? String(p.rental.tenant.tenantId) : "",
      amount: Number(p.amountPaid || 0),
      paymentDate: p.paymentDate,
      rentalPeriod: p.rentalPeriod,
      paymentMethod: p.paymentMethod || "Manual",
      reference: p.reference || "",
      remarks: p.paymentRemarks || ""
    };
  }

  function mapNoticeFromApi(n) {
    return {
      id: String(n.noticeId),
      tenantId: n.tenant ? String(n.tenant.tenantId) : "",
      rentalId: n.rental ? String(n.rental.rentalId) : "",
      type: n.noticeType || "Reminder",
      rentalPeriod: n.rentalPeriod,
      dueDate: n.dueDate,
      amountDue: Number(n.amountDue || 0),
      lateFee: Number(n.lateFee || 0),
      message: n.message || "",
      status: n.noticeStatus || "Pending",
      createdAt: n.createdAt || "",
      updatedAt: n.updatedAt || ""
    };
  }

  function mapUserFromApi(u, tenantsList) {
    const linkedTenant = tenantsList.find((t) => t.userId === String(u.userId));
    return {
      id: String(u.userId),
      username: u.username,
      email: u.email,
      password: "",
      role: String(u.role || "").toUpperCase() === "LANDLORD" ? "admin" : "tenant",
      tenantId: linkedTenant ? linkedTenant.id : null,
      fullName: linkedTenant
        ? `${linkedTenant.firstName} ${linkedTenant.lastName}`
        : u.username,
      status: u.accountStatus === "ACTIVE" ? "Active" : "Inactive"
    };
  }

  function syncFromBackend() {
    try {
      const roomsApi = apiRequest("GET", "/rooms");
      const bedsApi = apiRequest("GET", "/bedspaces");
      const tenantsApi = apiRequest("GET", "/tenants");
      const rentalsApi = apiRequest("GET", "/rentals");
      const paymentsApi = apiRequest("GET", "/payments");
      const usersApi = apiRequest("GET", "/users");
      const noticesApi = apiRequest("GET", "/notices");

      const mappedTenants = Array.isArray(tenantsApi) ? tenantsApi.map(mapTenantFromApi) : [];
      const syncedDb = {
        rooms: Array.isArray(roomsApi) ? roomsApi.map(mapRoomFromApi) : [],
        bedspaces: Array.isArray(bedsApi) ? bedsApi.map(mapBedFromApi) : [],
        tenants: mappedTenants,
        rentals: Array.isArray(rentalsApi) ? rentalsApi.map(mapRentalFromApi) : [],
        payments: Array.isArray(paymentsApi) ? paymentsApi.map(mapPaymentFromApi) : [],
        users: Array.isArray(usersApi) ? usersApi.map((u) => mapUserFromApi(u, mappedTenants)) : [],
        notices: Array.isArray(noticesApi) ? noticesApi.map(mapNoticeFromApi) : []
      };
      saveDb(syncedDb);
      backendConnected = true;
      return true;
    } catch (e) {
      backendConnected = false;
      return false;
    }
  }

  function countInclusiveMonths(startDateStr, endDateStr) {
    const start = new Date(startDateStr + "T00:00:00");
    const end = endDateStr ? new Date(endDateStr + "T00:00:00") : new Date();
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 1;
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
    return Math.max(1, months);
  }

  const DataService = {
    isBackendConnected() {
      return backendConnected;
    },

    syncFromBackend() {
      return syncFromBackend();
    },

    apiLogin(identifier, password) {
      const res = apiRequest("POST", "/auth/login", { identifier, password });
      syncFromBackend();
      const tenants = loadDb().tenants;
      const linkedTenant = res.tenantId ? tenants.find((t) => t.id === String(res.tenantId)) : null;
      return {
        id: String(res.userId),
        username: res.username,
        email: res.email,
        role: String(res.role || "").toUpperCase() === "LANDLORD" ? "admin" : "tenant",
        tenantId: res.tenantId ? String(res.tenantId) : null,
        fullName: linkedTenant ? `${linkedTenant.firstName} ${linkedTenant.lastName}` : res.username
      };
    },

    resetToSeed() {
      const seeded = clone(SEED_DATA);
      saveDb(seeded);
      return seeded;
    },

    /* ---------------- USERS & AUTH ---------------- */
    getUsers() {
      return loadDb().users;
    },

    findUserByCredential(identifier) {
      const key = String(identifier || "").trim().toLowerCase();
      return loadDb().users.find(
        (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
      ) || null;
    },

    addUser(userInput) {
      const username = String(userInput.username || "").trim();
      const email = String(userInput.email || "").trim();
      if (!username || !email || !userInput.password) {
        throw new Error("Username, email, and password are required.");
      }
      if (backendConnected) {
        const saved = apiRequest("POST", "/users", {
          username,
          email,
          password: String(userInput.password),
          role: userInput.role === "admin" ? "LANDLORD" : "TENANT",
          tenantId: userInput.role === "tenant" && userInput.tenantId ? Number(userInput.tenantId) : null
        });
        syncFromBackend();
        return loadDb().users.find((u) => u.id === String(saved.userId)) || saved;
      }
      const db = loadDb();
      const duplicate = db.users.some(
        (u) =>
          u.username.toLowerCase() === username.toLowerCase() ||
          u.email.toLowerCase() === email.toLowerCase()
      );
      if (duplicate) {
        throw new Error("Username or email already exists.");
      }
      const newUser = {
        id: generateId("user"),
        username,
        email,
        password: String(userInput.password),
        role: userInput.role === "admin" ? "admin" : "tenant",
        tenantId: userInput.role === "tenant" ? (userInput.tenantId || null) : null,
        fullName: String(userInput.fullName || username).trim(),
        status: userInput.status === "Inactive" ? "Inactive" : "Active"
      };
      db.users.push(newUser);
      saveDb(db);
      return newUser;
    },

    updateUser(id, updates) {
      if (backendConnected) {
        const payload = {};
        if (updates.username !== undefined) payload.username = String(updates.username).trim();
        if (updates.email !== undefined) payload.email = String(updates.email).trim();
        if (updates.password) payload.password = String(updates.password);
        if (updates.role !== undefined) payload.role = updates.role === "admin" ? "LANDLORD" : "TENANT";
        if (updates.status !== undefined) payload.accountStatus = updates.status === "Active" ? "ACTIVE" : "INACTIVE";
        if (updates.tenantId !== undefined && updates.tenantId !== null && updates.tenantId !== "") {
          payload.tenantId = Number(updates.tenantId);
        }
        apiRequest("PUT", `/users/${encodeURIComponent(id)}`, payload);
        syncFromBackend();
        return loadDb().users.find((u) => u.id === String(id));
      }
      const db = loadDb();
      const idx = db.users.findIndex((u) => u.id === id);
      if (idx === -1) throw new Error("User account not found.");
      const username = String(updates.username || db.users[idx].username).trim();
      const email = String(updates.email || db.users[idx].email).trim();
      const duplicate = db.users.some(
        (u) =>
          u.id !== id &&
          (u.username.toLowerCase() === username.toLowerCase() ||
            u.email.toLowerCase() === email.toLowerCase())
      );
      if (duplicate) {
        throw new Error("Another account already uses that username or email.");
      }
      db.users[idx] = {
        ...db.users[idx],
        username,
        email,
        fullName: String(updates.fullName ?? db.users[idx].fullName).trim(),
        role: updates.role ? (updates.role === "admin" ? "admin" : "tenant") : db.users[idx].role,
        tenantId:
          (updates.role || db.users[idx].role) === "tenant"
            ? (updates.tenantId !== undefined ? updates.tenantId : db.users[idx].tenantId)
            : null,
        status: updates.status || db.users[idx].status,
        password: updates.password ? String(updates.password) : db.users[idx].password
      };
      saveDb(db);
      return db.users[idx];
    },

    toggleUserStatus(id) {
      if (backendConnected) {
        apiRequest("PATCH", `/users/${encodeURIComponent(id)}/toggle-status`);
        syncFromBackend();
        return loadDb().users.find((u) => u.id === String(id));
      }
      const db = loadDb();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new Error("User account not found.");
      user.status = user.status === "Active" ? "Inactive" : "Active";
      saveDb(db);
      return user;
    },

    /* ---------------- TENANTS ---------------- */
    getTenants() {
      return loadDb().tenants;
    },

    getTenantById(id) {
      return loadDb().tenants.find((t) => t.id === id) || null;
    },

    addTenant(tenantInput) {
      const firstName = String(tenantInput.firstName || "").trim();
      const lastName = String(tenantInput.lastName || "").trim();
      const contactNumber = String(tenantInput.contactNumber || "").trim();
      const address = String(tenantInput.address || "").trim();
      const registrationDate = tenantInput.registrationDate || new Date().toISOString().slice(0, 10);
      if (!firstName || !lastName || !contactNumber || !address) {
        throw new Error("All tenant fields are required.");
      }
      if (backendConnected) {
        const saved = apiRequest("POST", "/tenants", {
          firstName,
          lastName,
          contactNumber,
          address,
          registrationDate,
          tenantStatus: tenantInput.status === "Inactive" ? "INACTIVE" : "ACTIVE"
        });
        syncFromBackend();
        return loadDb().tenants.find((t) => t.id === String(saved.tenantId)) || mapTenantFromApi(saved);
      }
      const db = loadDb();
      const newTenant = {
        id: generateId("ten"),
        firstName,
        lastName,
        contactNumber,
        address,
        registrationDate,
        status: tenantInput.status === "Inactive" ? "Inactive" : "Active"
      };
      db.tenants.push(newTenant);
      saveDb(db);
      return newTenant;
    },

    updateTenant(id, updates) {
      const db = loadDb();
      const idx = db.tenants.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error("Tenant not found.");
      const firstName = String(updates.firstName ?? db.tenants[idx].firstName).trim();
      const lastName = String(updates.lastName ?? db.tenants[idx].lastName).trim();
      const contactNumber = String(updates.contactNumber ?? db.tenants[idx].contactNumber).trim();
      const address = String(updates.address ?? db.tenants[idx].address).trim();
      if (!firstName || !lastName || !contactNumber || !address) {
        throw new Error("All tenant profile fields are required.");
      }
      if (backendConnected) {
        apiRequest("PUT", `/tenants/${encodeURIComponent(id)}`, {
          firstName,
          lastName,
          contactNumber,
          address,
          registrationDate: updates.registrationDate || db.tenants[idx].registrationDate,
          tenantStatus: (updates.status || db.tenants[idx].status) === "Inactive" ? "INACTIVE" : "ACTIVE"
        });
        syncFromBackend();
        return loadDb().tenants.find((t) => t.id === String(id));
      }
      db.tenants[idx] = {
        ...db.tenants[idx],
        firstName,
        lastName,
        contactNumber,
        address,
        registrationDate: updates.registrationDate || db.tenants[idx].registrationDate,
        status: updates.status || db.tenants[idx].status
      };
      saveDb(db);
      return db.tenants[idx];
    },

    /* ---------------- ROOMS ---------------- */
    getRooms() {
      return loadDb().rooms;
    },

    getRoomById(id) {
      return loadDb().rooms.find((r) => r.id === id) || null;
    },

    addRoom(roomInput) {
      const db = loadDb();
      const roomNumber = String(roomInput.roomNumber || "").trim().toUpperCase();
      const description = String(roomInput.description || "").trim();
      const capacity = Number(roomInput.capacity);
      const monthlyRate = Number(roomInput.monthlyRate);
          if (isNaN(monthlyRate) || monthlyRate < 0) {
          throw new Error("Monthly rate must be a non-negative number.");
        }
      if (!roomNumber || !description || isNaN(capacity) || capacity < 1) {
        throw new Error("Valid room number, description, and capacity (>= 1) are required.");
      }
      if (db.rooms.some((r) => r.roomNumber.toUpperCase() === roomNumber)) {
        throw new Error("Room number already exists.");
      }
      if (backendConnected) {
        const saved = apiRequest("POST", "/rooms", {
          roomNumber,
          roomType: String(roomInput.roomType || "").trim(),
          roomDescription: description,
          roomCapacity: capacity,
          monthlyRate: Number(roomInput.monthlyRate || 0),
          roomStatus: roomInput.status === "Unavailable" ? "MAINTENANCE" : "AVAILABLE"
        });
        syncFromBackend();
        return loadDb().rooms.find((r) => r.id === String(saved.roomId)) || mapRoomFromApi(saved);
      }
      const newRoom = {
        id: generateId("room"),
        roomNumber,
        roomType: String(roomInput.roomType || "").trim(),
        description,
        capacity,
        monthlyRate: Number(roomInput.monthlyRate || 0),
        status: roomInput.status === "Unavailable"
        ? "Unavailable"
        : "Available"
    };
      db.rooms.push(newRoom);
      saveDb(db);
      return newRoom;
    },

    updateRoom(id, updates) {
      const db = loadDb();
      const idx = db.rooms.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error("Room not found.");
      const roomNumber = String(updates.roomNumber ?? db.rooms[idx].roomNumber).trim().toUpperCase();
      if (db.rooms.some((r) => r.id !== id && r.roomNumber.toUpperCase() === roomNumber)) {
        throw new Error("Another room already uses that room number.");
      }
      const capacity = updates.capacity !== undefined ? Number(updates.capacity) : db.rooms[idx].capacity;
      if (isNaN(capacity) || capacity < 1) {
        throw new Error("Room capacity must be at least 1.");
      }
      const monthlyRate = updates.monthlyRate !== undefined
    ? Number(updates.monthlyRate)
    : db.rooms[idx].monthlyRate;
    if (isNaN(monthlyRate) || monthlyRate < 0) {
        throw new Error("Monthly rate must be a non-negative number.");
      }
      if (backendConnected) {
        apiRequest("PUT", `/rooms/${encodeURIComponent(id)}`, {
          roomNumber,
          roomType: String(updates.roomType ?? db.rooms[idx].roomType).trim(),
          roomDescription: String(updates.description ?? db.rooms[idx].description).trim(),
          roomCapacity: capacity,
          monthlyRate,
          roomStatus: (updates.status || db.rooms[idx].status) === "Unavailable" ? "MAINTENANCE" : "AVAILABLE"
        });
        syncFromBackend();
        return loadDb().rooms.find((r) => r.id === String(id));
      }
      db.rooms[idx] = {
        ...db.rooms[idx],
              roomNumber,
              roomType: String(updates.roomType ?? db.rooms[idx].roomType).trim(),
              description: String(updates.description ?? db.rooms[idx].description).trim(),
              capacity,
              monthlyRate: updates.monthlyRate !== undefined
              ? Number(updates.monthlyRate)
              : db.rooms[idx].monthlyRate,
              status: updates.status || db.rooms[idx].status
};
      saveDb(db);
      return db.rooms[idx];
    },

    /* ---------------- BED SPACES ---------------- */
    getBedSpaces() {
      return loadDb().bedspaces;
    },

    getBedSpaceById(id) {
      return loadDb().bedspaces.find((b) => b.id === id) || null;
    },

    generateNextBedLabel(roomId) {
      const db = loadDb();
      const room = db.rooms.find((r) => r.id === roomId);
      if (!room) return "";
      const existing = db.bedspaces.filter((b) => b.roomId === roomId);
      let index = existing.length + 1;
      let candidate = `${room.roomNumber}-B${index}`;
      while (db.bedspaces.some((b) => b.bedLabel.toUpperCase() === candidate.toUpperCase())) {
        index += 1;
        candidate = `${room.roomNumber}-B${index}`;
      }
      return candidate;
    },

    addBedSpace(bedInput) {
      const db = loadDb();
      const room = db.rooms.find((r) => r.id === bedInput.roomId);
      if (!room) throw new Error("Selected room does not exist.");
      const bedLabel = String(bedInput.bedLabel || this.generateNextBedLabel(room.id)).trim().toUpperCase();
      const monthlyRate = Number(bedInput.monthlyRate);
      if (!bedLabel || isNaN(monthlyRate) || monthlyRate < 0) {
        throw new Error("Valid bed label and non-negative monthly rate are required.");
      }
      if (db.bedspaces.some((b) => b.bedLabel.toUpperCase() === bedLabel)) {
        throw new Error("Bed label already exists.");
      }
      const roomBeds = db.bedspaces.filter(
       (bed) => bed.roomId === room.id
    );
    if (roomBeds.length >= room.capacity) {
        throw new Error(`Room ${room.roomNumber} has reached its capacity of ${room.capacity} bed(s).`
    );
}
      if (backendConnected) {
        const statusMap = { Available: "AVAILABLE", Occupied: "OCCUPIED", Unavailable: "RESERVED" };
        const saved = apiRequest("POST", `/bedspaces?roomId=${encodeURIComponent(room.id)}`, {
          bedspaceLabel: bedLabel,
          rentalRate: monthlyRate,
          availabilityStatus: statusMap[bedInput.status] || "AVAILABLE"
        });
        syncFromBackend();
        return loadDb().bedspaces.find((b) => b.id === String(saved.bedspaceId)) || mapBedFromApi(saved);
      }
      const newBed = {
        id: generateId("bed"),
        roomId: room.id,
        bedLabel,
        monthlyRate,
        status: ["Available", "Occupied", "Unavailable"].includes(bedInput.status)
          ? bedInput.status
          : "Available"
      };
      db.bedspaces.push(newBed);
      saveDb(db);
      return newBed;
    },

    updateBedSpace(id, updates) {
      const db = loadDb();
      const idx = db.bedspaces.findIndex((b) => b.id === id);
      
         if (idx === -1) {
             throw new Error("Bed space not found.");
        }

      const roomId = updates.roomId || db.bedspaces[idx].roomId; 
      const destinationRoom = db.rooms.find((room) => room.id === roomId);
        if (!destinationRoom) {
            throw new Error("Selected room does not exist.");
            }

      const room = db.rooms.find((r) => r.id === roomId);
            if (!room) {  
              throw new Error("Selected room does not exist.");
              }
      if (idx === -1) 
        throw new Error("Bed space not found.");
      
      
      const bedLabel = String(updates.bedLabel ?? db.bedspaces[idx].bedLabel).trim().toUpperCase();
      if (db.bedspaces.some((b) => b.id !== id && b.bedLabel.toUpperCase() === bedLabel)) {
              throw new Error("Another bed space already uses that label.");
            }


      const monthlyRate = updates.monthlyRate !== undefined ? Number(updates.monthlyRate) : db.bedspaces[idx].monthlyRate;
      if (isNaN(monthlyRate) || monthlyRate < 0) {
              throw new Error("Monthly rate must be a non-negative number.");
             }

      const hasActiveRental = db.rentals.some((r) => r.bedSpaceId === id && r.status === "Active");
      if (hasActiveRental && updates.status && updates.status !== "Occupied") {
        throw new Error("Cannot change status of a bed space with an active rental.");
      }
      if (backendConnected) {
        const statusMap = { Available: "AVAILABLE", Occupied: "OCCUPIED", Unavailable: "RESERVED" };
        apiRequest("PUT", `/bedspaces/${encodeURIComponent(id)}`, {
          bedspaceLabel: bedLabel,
          rentalRate: monthlyRate,
          availabilityStatus: statusMap[updates.status || db.bedspaces[idx].status] || "AVAILABLE"
        });
        syncFromBackend();
        return loadDb().bedspaces.find((b) => b.id === String(id));
      }
      db.bedspaces[idx] = {
        ...db.bedspaces[idx],
        roomId: updates.roomId || db.bedspaces[idx].roomId,
        bedLabel,
        monthlyRate,
        status: updates.status || db.bedspaces[idx].status
      };
      saveDb(db);
      return db.bedspaces[idx];
    },

    /* ---------------- RENTALS ---------------- */
    getRentals() {
      return loadDb().rentals;
    },

    getActiveRentals() {
      return loadDb().rentals.filter((r) => r.status === "Active");
    },

    assignBedSpace(rentalInput) {
      const db = loadDb();
     

      const tenant = db.tenants.find((t) => t.id === rentalInput.tenantId);
      if (!tenant) 
        throw new Error("Selected tenant does not exist.");
      if (tenant.status !== "Active") {
        throw new Error("Only Active tenants can be assigned a bed space.");
      }
      
      const bed = db.bedspaces.find((b) => b.id === rentalInput.bedSpaceId);
      if (!bed) 
        throw new Error("Selected bed space does not exist.");
      if (bed.status !== "Available") {
        throw new Error("Only Available bed spaces can be assigned.");
      }
       const room = db.rooms.find((r) => r.id === bed.roomId);
      if (!room || room.status === "Unavailable") {
          throw new Error("Beds in this room are unavailable.");  
      } 

      const bedHasActive = db.rentals.some(
        (r) => r.bedSpaceId === bed.id && r.status === "Active"
      );
      if (bedHasActive) {
        throw new Error("This bed space already has an active rental assignment.");
      }
      const startDate = rentalInput.startDate;
      if (!startDate) throw new Error("Rental start date is required.");
      const monthlyRate = Number(rentalInput.monthlyRate);
      if (isNaN(monthlyRate) || monthlyRate < 0) {
        throw new Error("Monthly rate must be a non-negative number.");
      }

      

      if (backendConnected) {
        const saved = apiRequest("POST", "/rentals/assign", {
          tenantId: Number(tenant.id),
          bedspaceId: Number(bed.id),
          rentalStartDate: startDate,
          rentalRate: monthlyRate
        });
        syncFromBackend();
        return loadDb().rentals.find((r) => r.id === String(saved.rentalId)) || mapRentalFromApi(saved);
      }

      const newRental = {
        id: generateId("rent"),
        tenantId: tenant.id,
        bedSpaceId: bed.id,
        startDate,
        endDate: null,
        monthlyRate,
        status: "Active"
      };
      db.rentals.push(newRental);
      bed.status = "Occupied";
      saveDb(db);
      return newRental;
    },

    endRental(rentalId, endDate) {
      const db = loadDb();
      const rental = db.rentals.find((r) => r.id === rentalId);
      if (!rental) throw new Error("Rental assignment not found.");
      if (rental.status !== "Active") {
        throw new Error("This rental assignment has already ended.");
      }
      if (!endDate) throw new Error("Move-out date is required.");
      if (endDate < rental.startDate) {
        throw new Error("Move-out date cannot be earlier than the rental start date.");
      }
      if (backendConnected) {
        apiRequest("PUT", `/rentals/${encodeURIComponent(rentalId)}/move-out`, {
          rentalEndDate: endDate
        });
        syncFromBackend();
        return loadDb().rentals.find((r) => r.id === String(rentalId));
      }
      rental.endDate = endDate;
      rental.status = "Ended";

      const bed = db.bedspaces.find((b) => b.id === rental.bedSpaceId);
      if (bed && bed.status !== "Unavailable") {
        bed.status = "Available";
      }
      saveDb(db);
      return rental;
    },

    /* ---------------- PAYMENTS ---------------- */
    getPayments() {
      return loadDb().payments;
    },

    recordPayment(paymentInput) {
      const db = loadDb();
      const rental = db.rentals.find((r) => r.id === paymentInput.rentalId);
      if (!rental) throw new Error("A valid rental assignment is required.");
      const amount = Number(paymentInput.amount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error("Payment amount must be greater than 0.");
      }
      if (!paymentInput.paymentDate) {
        throw new Error("Payment date is required.");
      }
      if (!paymentInput.rentalPeriod) {
        throw new Error("Rental period is required.");
      }
      const paymentMethod = paymentInput.paymentMethod === "Digital" ? "Digital" : "Manual";
      if (backendConnected) {
        const saved = apiRequest("POST", "/payments", {
          rentalId: Number(rental.id),
          amountPaid: amount,
          paymentDate: paymentInput.paymentDate,
          rentalPeriod: paymentInput.rentalPeriod,
          paymentMethod,
          reference: String(paymentInput.reference || "").trim(),
          paymentRemarks: String(paymentInput.remarks || "").trim()
        });
        syncFromBackend();
        return loadDb().payments.find((p) => p.id === String(saved.paymentId)) || mapPaymentFromApi(saved);
      }
      const newPayment = {
        id: generateId("pay"),
        rentalId: rental.id,
        tenantId: rental.tenantId,
        amount,
        paymentDate: paymentInput.paymentDate,
        rentalPeriod: paymentInput.rentalPeriod,
        paymentMethod,
        reference: String(paymentInput.reference || "").trim(),
        remarks: String(paymentInput.remarks || "").trim()
      };
      db.payments.push(newPayment);

      // Mark matching payment reminder / overdue notices as Paid
      const todayStr = new Date().toISOString().slice(0, 10);
      db.notices.forEach((n) => {
        if (
          n.rentalId === rental.id &&
          n.status !== "Paid" &&
          n.rentalPeriod === paymentInput.rentalPeriod
        ) {
          n.status = "Paid";
          n.updatedAt = todayStr;
        }
      });

      saveDb(db);
      return newPayment;
    },

    /* ---------------- SYSTEM NOTICES (REMINDERS & OVERDUE) ---------------- */
    getNotices() {
      return loadDb().notices;
    },

    getNoticesByTenant(tenantId) {
      return loadDb().notices.filter((n) => n.tenantId === tenantId);
    },

    sendPaymentReminder(input) {
      const db = loadDb();
      const rental = db.rentals.find((r) => r.id === input.rentalId);
      if (!rental) throw new Error("A valid rental assignment is required.");
      const amountDue = Number(input.amountDue);
      if (isNaN(amountDue) || amountDue <= 0) {
        throw new Error("Amount due must be greater than 0.");
      }
      if (!input.rentalPeriod) throw new Error("Rental period is required.");
      if (!input.dueDate) throw new Error("Due date is required.");

      if (backendConnected) {
        const saved = apiRequest("POST", "/notices/reminder", {
          rentalId: Number(rental.id),
          rentalPeriod: input.rentalPeriod,
          dueDate: input.dueDate,
          amountDue,
          message: String(input.message || "").trim()
        });
        syncFromBackend();
        return loadDb().notices.find((n) => n.id === String(saved.noticeId)) || mapNoticeFromApi(saved);
      }

      const todayStr = new Date().toISOString().slice(0, 10);
      const message =
        String(input.message || "").trim() ||
        `Payment reminder for ${input.rentalPeriod}: Please pay on or before ${input.dueDate}.`;

      const notice = {
        id: generateId("notice"),
        tenantId: rental.tenantId,
        rentalId: rental.id,
        type: "Reminder",
        rentalPeriod: input.rentalPeriod,
        dueDate: input.dueDate,
        amountDue,
        lateFee: 0,
        message,
        status: "Pending",
        createdAt: todayStr,
        updatedAt: todayStr
      };
      db.notices.push(notice);
      saveDb(db);
      return notice;
    },

    markNoticeOverdue(noticeId, lateFeeInput, customMessage) {
      const db = loadDb();
      const notice = db.notices.find((n) => n.id === noticeId);
      if (!notice) throw new Error("Notice not found.");
      if (notice.status === "Paid") {
        throw new Error("This notice has already been paid.");
      }
      const lateFee = Number(lateFeeInput || 0);
      if (isNaN(lateFee) || lateFee < 0) {
        throw new Error("Late fee must be 0 or greater.");
      }
      if (backendConnected) {
        apiRequest("PUT", `/notices/${encodeURIComponent(noticeId)}/overdue`, {
          lateFee,
          message: String(customMessage || "").trim()
        });
        syncFromBackend();
        return loadDb().notices.find((n) => n.id === String(noticeId));
      }
      const todayStr = new Date().toISOString().slice(0, 10);
      notice.type = "Overdue";
      notice.status = "Overdue";
      notice.lateFee = lateFee;
      notice.message =
        String(customMessage || "").trim() ||
        `Overdue notice: Your payment for ${notice.rentalPeriod} (due ${notice.dueDate}) is past due.${
          lateFee > 0 ? ` A late fee of ₱${lateFee.toFixed(2)} has been applied.` : ""
        }`;
      notice.updatedAt = todayStr;
      saveDb(db);
      return notice;
    },

    /* ---------------- COMPUTED SUMMARIES ---------------- */
    getRentalBalanceSummary(rentalId) {
      const db = loadDb();
      const rental = db.rentals.find((r) => r.id === rentalId);
      if (!rental) return { totalCharge: 0, totalPaid: 0, balance: 0, status: "Unpaid", months: 0 };
      const months = countInclusiveMonths(rental.startDate, rental.endDate);
      const lateFees = db.notices
        .filter((n) => n.rentalId === rental.id)
        .reduce((sum, n) => sum + Number(n.lateFee || 0), 0);
      const totalCharge = months * Number(rental.monthlyRate || 0) + lateFees;
      const totalPaid = db.payments
        .filter((p) => p.rentalId === rental.id)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const balance = Math.max(0, totalCharge - totalPaid);
      let status = "Unpaid";
      if (totalCharge === 0 || balance === 0) {
        status = "Paid";
      } else if (totalPaid > 0) {
        status = "Partial";
      }
      return { totalCharge, totalPaid, balance, status, months };
    },

    getTenantBalanceSummary(tenantId) {
      const db = loadDb();
      const tenantRentals = db.rentals.filter((r) => r.tenantId === tenantId);
      let totalCharge = 0;
      let totalPaid = 0;
      tenantRentals.forEach((r) => {
        const s = this.getRentalBalanceSummary(r.id);
        totalCharge += s.totalCharge;
        totalPaid += s.totalPaid;
      });
      const balance = Math.max(0, totalCharge - totalPaid);
      let status = "Unpaid";
      if (tenantRentals.length === 0) {
        status = "Paid";
      } else if (totalCharge === 0 || balance === 0) {
        status = "Paid";
      } else if (totalPaid > 0) {
        status = "Partial";
      }
      return { totalCharge, totalPaid, balance, status };
    },

    getDashboardStats() {
      const db = loadDb();
      const totalRooms = db.rooms.length;
      const totalBeds = db.bedspaces.length;
      const occupiedBeds = db.bedspaces.filter((b) => b.status === "Occupied").length;
      const availableBeds = db.bedspaces.filter((b) => b.status === "Available").length;
      const unavailableBeds = db.bedspaces.filter((b) => b.status === "Unavailable").length;
      const activeTenants = db.tenants.filter((t) => t.status === "Active").length;
      const totalCollected = db.payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const totalOutstanding = db.rentals.reduce((sum, r) => {
        return sum + this.getRentalBalanceSummary(r.id).balance;
      }, 0);

      return {
        totalRooms,
        totalBeds,
        occupiedBeds,
        availableBeds,
        unavailableBeds,
        activeTenants,
        totalCollected,
        totalOutstanding
      };
    }
  };

  syncFromBackend();
  global.DataService = DataService;
})(window);
