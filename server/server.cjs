const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 4000);
const DATA_FILE = path.join(__dirname, 'data.json');

function readDb() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function createId(prefix) {
  return `${prefix}${crypto.randomBytes(4).toString('hex')}`;
}

function getTokenFromRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.slice(7);
}

function getAuthenticatedUser(req, db) {
  const token = getTokenFromRequest(req);
  if (!token || !db.sessions[token]) {
    return null;
  }

  return db.users.find((user) => user.id === db.sessions[token]) || null;
}

function requireAuth(req, res, db) {
  const user = getAuthenticatedUser(req, db);
  if (!user) {
    sendJson(res, 401, { success: false, message: 'Unauthorized' });
    return null;
  }

  return user;
}

function paginate(items, page = 0, size = 10) {
  const normalizedPage = Number(page) || 0;
  const normalizedSize = Number(size) || 10;
  const startIndex = normalizedPage * normalizedSize;
  const pagedItems = items.slice(startIndex, startIndex + normalizedSize);
  const totalElements = items.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / normalizedSize));

  return {
    content: pagedItems,
    pageNumber: normalizedPage,
    page: normalizedPage,
    pageSize: normalizedSize,
    size: normalizedSize,
    totalElements,
    totalPages,
    first: normalizedPage === 0,
    last: normalizedPage >= totalPages - 1,
    hasNext: normalizedPage < totalPages - 1,
    hasPrevious: normalizedPage > 0,
  };
}

function getCommonByCode(db, type, code) {
  return (db.commons[type] || []).find((item) => item.commonCode === code) || null;
}

function serializePatientDocument(db, document) {
  const docType = getCommonByCode(db, 'DOCUMENT_TYPE', document.documentTypeCode);
  return {
    id: document.id,
    type: docType?.commonDesc || document.documentTypeCode,
    number: document.documentNumber,
    documentNumber: document.documentNumber,
    documentTypeCode: docType,
    isVerified: document.isVerified ?? true,
    verified: document.isVerified ?? true,
  };
}

function serializePatient(db, patient) {
  const gender = getCommonByCode(db, 'GENDER', patient.genderCode);
  const bloodType = getCommonByCode(db, 'BLOOD_TYPE', patient.bloodTypeCode);

  return {
    id: patient.id,
    patientId: patient.patientId,
    firstName: patient.firstName,
    lastName: patient.lastName,
    email: patient.email,
    phone: patient.phone,
    dateOfBirth: patient.dateOfBirth,
    gender: gender?.commonDesc?.toLowerCase() || 'other',
    genderCode: gender,
    address: patient.address,
    emergencyContact: patient.emergencyContact,
    emergencyPhone: patient.emergencyPhone,
    bloodType: bloodType?.commonDesc || '',
    bloodTypeCode: bloodType,
    allergies:
      typeof patient.allergies === 'string'
        ? patient.allergies
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)
        : patient.allergies || [],
    medicalHistory: patient.medicalHistory || '',
    documents: (patient.documents || []).map((document) => serializePatientDocument(db, document)),
    createdAt: patient.createdAt,
    updatedAt: patient.updatedAt,
    createdDate: patient.createdAt,
  };
}

function serializeDepartment(department) {
  return {
    ...department,
    id: department.deptId,
  };
}

function serializeSpecialization(db, specialization) {
  const department = db.departments.find((item) => item.deptId === specialization.departmentId);
  return {
    id: specialization.id,
    hospitalId: specialization.hospitalId,
    speciality: specialization.speciality,
    departmentDTO: department
      ? {
          id: department.deptId,
          hospitalId: department.hospitalId,
          name: department.name,
          description: department.description,
          location: department.location,
          phone: department.phone,
          active: true,
        }
      : null,
  };
}

function serializeDoctor(db, doctor) {
  const department = db.departments.find((item) => item.deptId === doctor.departmentId);
  const specializations = (doctor.specializationIds || [])
    .map((specializationId) => db.specializations.find((item) => item.id === specializationId))
    .filter(Boolean)
    .map((item) => ({ id: item.id, speciality: item.speciality }));

  return {
    id: doctor.id,
    hospitalId: doctor.hospitalId,
    nameSpecilization: `Dr. ${doctor.firstName} ${doctor.lastName} - ${specializations[0]?.speciality || 'General'}`,
    firstName: doctor.firstName,
    lastName: doctor.lastName,
    email: doctor.email,
    phone: doctor.phone,
    specializations,
    degrees: doctor.degrees || [],
    department: department
      ? { id: department.deptId, name: department.name, active: true }
      : { id: '', name: '', active: false },
    experience: Number(doctor.experience) || 0,
    consultationCharge: Number(doctor.consultationCharge) || 0,
    createdAt: doctor.createdAt,
    updatedAt: doctor.updatedAt,
    active: doctor.active !== false,
    specialization: specializations[0]?.speciality || 'General',
    licenseNumber: doctor.degrees?.[0]?.licenseCode || '',
    availability: [],
  };
}

function serializeMedicine(db, medicine) {
  return {
    id: medicine.id,
    hospitalId: medicine.hospitalId,
    name: medicine.name,
    description: medicine.description,
    genericName: medicine.genericName,
    manufacturer: medicine.manufacturer,
    category: medicine.category,
    totalQuantity: (medicine.activeBatches || []).reduce(
      (sum, batch) => sum + Number(batch.remainingQuantity || 0),
      0
    ),
    activeBatches: (medicine.activeBatches || []).map((batch) => ({
      ...batch,
      taxes: (batch.taxes || []).map((taxRef) => {
        const tax = db.taxes.find(
          (item) => item.id === taxRef.taxId || item.taxCode === taxRef.taxCode
        );
        return tax
          ? { taxId: tax.id, taxCode: tax.taxCode, taxName: tax.taxName, rate: tax.rate }
          : taxRef;
      }),
    })),
    transactions: medicine.transactions || [],
  };
}

function serializeAppointment(db, appointment) {
  const patient = db.patients.find((item) => item.id === appointment.patientId);
  const doctor = db.doctors.find((item) => item.id === appointment.doctorId);
  const specializationId = doctor?.specializationIds?.[0];
  const specialization = specializationId
    ? db.specializations.find((item) => item.id === specializationId)
    : null;
  const department = doctor
    ? db.departments.find((item) => item.deptId === doctor.departmentId)
    : null;

  return {
    id: appointment.id,
    hospitalId: appointment.hospitalId,
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    appointmentDate: appointment.appointmentDate,
    appointmentTime: appointment.appointmentTime,
    status: appointment.status,
    reason: appointment.reason,
    notes: appointment.notes || '',
    createdAt: appointment.createdAt,
    updatedAt: appointment.updatedAt,
    patient: patient
      ? {
          id: patient.id,
          firstName: patient.firstName,
          lastName: patient.lastName,
          email: patient.email,
          phone: patient.phone,
        }
      : null,
    doctor: doctor
      ? {
          id: doctor.id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email,
          phone: doctor.phone,
          nameSpecilization: `Dr. ${doctor.firstName} ${doctor.lastName} - ${specialization?.speciality || 'General'}`,
          active: doctor.active !== false,
        }
      : null,
    departmentDTO: department
      ? { id: department.deptId, name: department.name, active: true }
      : null,
    specializationDTO: specialization
      ? { id: specialization.id, speciality: specialization.speciality }
      : null,
  };
}

function matchSearchValue(value, search) {
  return String(value || '')
    .toLowerCase()
    .includes(search);
}

function handleAuthRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/auth/login' && req.method === 'POST') {
    parseBody(req)
      .then((body) => {
        const user = db.users.find(
          (item) => item.username === body.username && item.password === body.password
        );
        if (!user) {
          sendJson(res, 401, { success: false, message: 'Invalid username or password' });
          return;
        }

        const token = crypto.randomBytes(24).toString('hex');
        db.sessions[token] = user.id;
        writeDb(db);

        sendJson(res, 200, {
          success: true,
          message: 'Login successful',
          data: {
            token,
            user: {
              id: user.id,
              username: user.username,
              fullName: user.fullName,
              email: user.email,
              roles: user.roles,
            },
          },
        });
      })
      .catch(() => sendJson(res, 400, { success: false, message: 'Invalid request body' }));
    return true;
  }

  if (pathname === '/hms/api/auth/me' && req.method === 'GET') {
    const user = requireAuth(req, res, db);
    if (!user) return true;
    sendJson(res, 200, {
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
          email: user.email,
          roles: user.roles,
        },
      },
    });
    return true;
  }

  if (pathname === '/hms/api/auth/logout' && req.method === 'POST') {
    const token = getTokenFromRequest(req);
    if (token && db.sessions[token]) {
      delete db.sessions[token];
      writeDb(db);
    }
    sendJson(res, 200, { success: true, message: 'Logged out' });
    return true;
  }

  return false;
}

function handleGeneralRoutes(req, res, db, pathname, url, user) {
  const hospitalsMatch = pathname.match(/^\/hms\/api\/user-hospitals\/([^/]+)\/hospitals$/);
  if (hospitalsMatch && req.method === 'GET') {
    const username = decodeURIComponent(hospitalsMatch[1]);
    const matchedUser = db.users.find((item) => item.username === username);
    const hospitals = db.hospitals.filter((item) => item.userId === matchedUser?.id);
    sendJson(res, 200, { success: true, data: hospitals });
    return true;
  }

  const commonsMatch = pathname.match(/^\/hms\/api\/commons\/fetch-by-types\/([^/]+)$/);
  if (commonsMatch && (req.method === 'GET' || req.method === 'POST')) {
    const type = decodeURIComponent(commonsMatch[1]).toUpperCase();
    sendJson(res, 200, db.commons[type] || []);
    return true;
  }

  if (pathname === '/hms/api/tax/active' && req.method === 'GET') {
    sendJson(res, 200, { success: true, data: db.taxes.filter((item) => item.active) });
    return true;
  }

  if (pathname === '/hms/api/staff' && req.method === 'GET') {
    sendJson(res, 200, db.staff);
    return true;
  }

  if (pathname === '/hms/api/hospital' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const hospital = {
        id: createId('UH'),
        userId: user.id,
        hospitalId: body.hospitalId || createId('HOSP').toUpperCase(),
        hospitalName: body.hospitalName || 'New Hospital',
        employeeId: body.employeeId || 'EMPNEW',
      };
      db.hospitals.push(hospital);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Hospital created successfully',
        data: hospital,
      });
    });
    return true;
  }

  if (pathname === '/hms/api/medical-records' && req.method === 'GET') {
    const patientId = url.searchParams.get('patientId');
    const records = db.medicalRecords.filter((item) => !patientId || item.patientId === patientId);
    sendJson(res, 200, records);
    return true;
  }

  if (pathname === '/hms/api/medical-records/register' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const record = {
        id: createId('MR'),
        ...body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.medicalRecords.unshift(record);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Medical record created successfully',
        data: record,
      });
    });
    return true;
  }

  return false;
}

function handlePatientRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/patients/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const search = String(body.search || '')
        .toLowerCase()
        .trim();
      const hospitalId = body.hospitalId || body.hospitalCode;
      let patients = db.patients.filter((item) => !hospitalId || item.hospitalId === hospitalId);

      if (body.genderCode) {
        patients = patients.filter((item) => item.genderCode === body.genderCode);
      }

      if (search) {
        patients = patients.filter(
          (item) =>
            matchSearchValue(item.firstName, search) ||
            matchSearchValue(item.lastName, search) ||
            matchSearchValue(item.email, search) ||
            matchSearchValue(item.phone, search) ||
            matchSearchValue(item.patientId, search) ||
            (item.documents || []).some((document) =>
              matchSearchValue(document.documentNumber, search)
            )
        );
      }

      const content = patients.map((patient) => ({
        patientDTO: serializePatient(db, patient),
        patientDocumentDTO: (patient.documents || []).map((document) =>
          serializePatientDocument(db, document)
        ),
      }));

      sendJson(res, 200, paginate(content, body.page, body.size));
    });
    return true;
  }

  const patientByIdMatch = pathname.match(/^\/hms\/api\/patients\/fetch-by-id\/([^/]+)$/);
  if (patientByIdMatch && req.method === 'GET') {
    const patient = db.patients.find((item) => item.id === patientByIdMatch[1]);
    if (!patient) {
      sendJson(res, 404, { success: false, message: 'Patient not found' });
      return true;
    }

    sendJson(res, 200, {
      success: true,
      message: 'Patient fetched successfully',
      data: {
        patientDTO: serializePatient(db, patient),
        patientDocumentDTO: (patient.documents || []).map((document) =>
          serializePatientDocument(db, document)
        ),
      },
    });
    return true;
  }

  if (pathname === '/hms/api/patients/register' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const patientPayload = body.patientPayload || {};
      const newPatient = {
        id: createId('PAT'),
        patientId: patientPayload.patientId || `PAT${Date.now()}`,
        hospitalId: patientPayload.hospitalId,
        firstName: patientPayload.firstName,
        lastName: patientPayload.lastName,
        email: patientPayload.email,
        phone: patientPayload.phone,
        dateOfBirth: patientPayload.dateOfBirth,
        genderCode: patientPayload.genderCode,
        address: patientPayload.address,
        emergencyContact: patientPayload.emergencyContact,
        emergencyPhone: patientPayload.emergencyPhone,
        bloodTypeCode: patientPayload.bloodTypeCode,
        allergies: patientPayload.allergies || '',
        medicalHistory: patientPayload.medicalHistory || '',
        documents: (body.patientDocumentPayload || []).map((document) => ({
          id: createId('DOC-P'),
          ...document,
          isVerified: true,
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.patients.unshift(newPatient);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Patient created successfully',
        data: serializePatient(db, newPatient),
      });
    });
    return true;
  }

  const patientUpdateMatch = pathname.match(/^\/hms\/api\/patients\/([^/]+)$/);
  if (patientUpdateMatch && req.method === 'PUT') {
    parseBody(req).then((body) => {
      const index = db.patients.findIndex((item) => item.id === patientUpdateMatch[1]);
      if (index === -1) {
        sendJson(res, 404, { success: false, message: 'Patient not found' });
        return;
      }

      const patientPayload = body.patientPayload || {};
      const existing = db.patients[index];
      db.patients[index] = {
        ...existing,
        ...patientPayload,
        documents: (body.patientDocumentPayload || []).map((document, documentIndex) => ({
          id: existing.documents?.[documentIndex]?.id || createId('DOC-P'),
          ...document,
          isVerified: true,
        })),
        updatedAt: new Date().toISOString(),
      };

      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Patient updated successfully',
        data: serializePatient(db, db.patients[index]),
      });
    });
    return true;
  }

  return false;
}

function handleDoctorRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/doctor/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const search = String(body.search || '')
        .toLowerCase()
        .trim();
      const hospitalCode = body.hospitalCode || body.hospitalId;
      let doctors = db.doctors.filter((item) => !hospitalCode || item.hospitalId === hospitalCode);

      if (Array.isArray(body.specializations) && body.specializations.length > 0) {
        doctors = doctors.filter((item) =>
          item.specializationIds.some((specializationId) =>
            body.specializations.includes(specializationId)
          )
        );
      }

      if (search) {
        doctors = doctors.filter((item) => {
          const serialized = serializeDoctor(db, item);
          return (
            matchSearchValue(item.firstName, search) ||
            matchSearchValue(item.lastName, search) ||
            matchSearchValue(item.email, search) ||
            matchSearchValue(item.phone, search) ||
            serialized.specializations.some((specialization) =>
              matchSearchValue(specialization.speciality, search)
            )
          );
        });
      }

      const content = doctors.map((doctor) => serializeDoctor(db, doctor));
      sendJson(res, 200, paginate(content, body.page, body.size));
    });
    return true;
  }

  const doctorByIdMatch = pathname.match(/^\/hms\/api\/doctor\/([^/]+)$/);
  if (doctorByIdMatch && req.method === 'GET') {
    const doctor = db.doctors.find((item) => item.id === doctorByIdMatch[1]);
    if (!doctor) {
      sendJson(res, 404, { success: false, message: 'Doctor not found' });
      return true;
    }

    sendJson(res, 200, { success: true, data: serializeDoctor(db, doctor) });
    return true;
  }

  if (pathname === '/hms/api/doctor/register' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const newDoctor = {
        id: createId('DOC'),
        hospitalId: body.hospitalId,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone,
        departmentId: body.department,
        specializationIds: body.specializations || [],
        experience: Number(body.experience) || 0,
        consultationCharge: Number(body.consultationCharge) || 0,
        degrees: (body.degrees || []).map((degree) => ({
          id: createId('DEG'),
          ...degree,
          doctorId: '',
        })),
        active: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      newDoctor.degrees = newDoctor.degrees.map((degree) => ({
        ...degree,
        doctorId: newDoctor.id,
      }));
      db.doctors.unshift(newDoctor);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Doctor registered successfully',
        data: serializeDoctor(db, newDoctor),
      });
    });
    return true;
  }

  const doctorUpdateMatch = pathname.match(/^\/hms\/api\/doctor\/update\/([^/]+)$/);
  if (doctorUpdateMatch && req.method === 'PUT') {
    parseBody(req).then((body) => {
      const index = db.doctors.findIndex((item) => item.id === doctorUpdateMatch[1]);
      if (index === -1) {
        sendJson(res, 404, { success: false, message: 'Doctor not found' });
        return;
      }

      const existing = db.doctors[index];
      db.doctors[index] = {
        ...existing,
        hospitalId: body.hospitalId || existing.hospitalId,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone,
        departmentId: body.department,
        specializationIds: body.specializations || [],
        experience: Number(body.experience) || 0,
        consultationCharge: Number(body.consultationCharge) || 0,
        degrees: (body.degrees || []).map((degree, degreeIndex) => ({
          id: existing.degrees?.[degreeIndex]?.id || createId('DEG'),
          ...degree,
          doctorId: existing.id,
        })),
        updatedAt: new Date().toISOString(),
      };
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Doctor updated successfully',
        data: serializeDoctor(db, db.doctors[index]),
      });
    });
    return true;
  }

  const doctorStatsMatch = pathname.match(/^\/hms\/api\/doctor\/stats\/([^/]+)$/);
  if (doctorStatsMatch && req.method === 'GET') {
    const doctors = db.doctors.filter((item) => item.hospitalId === doctorStatsMatch[1]);
    const specializations = new Set(doctors.flatMap((doctor) => doctor.specializationIds || []));
    const totalExperience = doctors.reduce(
      (sum, doctor) => sum + Number(doctor.experience || 0),
      0
    );
    const totalConsultation = doctors.reduce(
      (sum, doctor) => sum + Number(doctor.consultationCharge || 0),
      0
    );

    sendJson(res, 200, {
      success: true,
      data: {
        totalDoctors: doctors.length,
        totalSpecializations: specializations.size,
        averageExperienceYears: doctors.length ? Math.round(totalExperience / doctors.length) : 0,
        averageConsultationCharge: doctors.length
          ? Math.round(totalConsultation / doctors.length)
          : 0,
      },
    });
    return true;
  }

  return false;
}

function handleDepartmentRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/department/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const search = String(body.search || '')
        .toLowerCase()
        .trim();
      let departments = db.departments.filter(
        (item) => !body.hospitalId || item.hospitalId === body.hospitalId
      );
      if (search) {
        departments = departments.filter(
          (item) =>
            matchSearchValue(item.name, search) ||
            matchSearchValue(item.description, search) ||
            matchSearchValue(item.location, search)
        );
      }

      sendJson(res, 200, {
        success: true,
        data: paginate(
          departments.map((department) => serializeDepartment(department)),
          body.page,
          body.size
        ),
      });
    });
    return true;
  }

  const departmentByHospitalMatch = pathname.match(
    /^\/hms\/api\/department\/by-hospital\/([^/]+)$/
  );
  if (departmentByHospitalMatch && req.method === 'GET') {
    const departments = db.departments
      .filter((item) => item.hospitalId === departmentByHospitalMatch[1])
      .map((department) => serializeDepartment(department));
    sendJson(res, 200, { success: true, data: departments });
    return true;
  }

  if (pathname === '/hms/api/department' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const newDepartment = {
        deptId: createId('DEPT').toUpperCase(),
        hospitalId: body.hospitalId,
        name: body.name,
        description: body.description,
        location: body.location,
        phone: body.phone,
        headDoctorId: body.headDoctorId || null,
        doctorCount: 0,
        patientCount: 0,
        patientCountToday: 0,
      };
      db.departments.unshift(newDepartment);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Department created successfully',
        data: serializeDepartment(newDepartment),
      });
    });
    return true;
  }

  const departmentUpdateMatch = pathname.match(/^\/hms\/api\/department\/([^/]+)$/);
  if (departmentUpdateMatch && req.method === 'PUT') {
    parseBody(req).then((body) => {
      const index = db.departments.findIndex((item) => item.deptId === departmentUpdateMatch[1]);
      if (index === -1) {
        sendJson(res, 404, { success: false, message: 'Department not found' });
        return;
      }

      db.departments[index] = {
        ...db.departments[index],
        hospitalId: body.hospitalId || db.departments[index].hospitalId,
        name: body.name,
        description: body.description,
        location: body.location,
        phone: body.phone,
        headDoctorId: body.headDoctorId || null,
      };
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Department updated successfully',
        data: serializeDepartment(db.departments[index]),
      });
    });
    return true;
  }

  if (departmentUpdateMatch && req.method === 'DELETE') {
    db.departments = db.departments.filter((item) => item.deptId !== departmentUpdateMatch[1]);
    writeDb(db);
    sendJson(res, 200, { success: true, message: 'Department deleted successfully' });
    return true;
  }

  if (pathname === '/hms/api/specialization/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const hospitalId = body.hospitalId;
      const specializations = db.specializations
        .filter((item) => !hospitalId || item.hospitalId === hospitalId)
        .map((item) => serializeSpecialization(db, item));
      sendJson(res, 200, {
        success: true,
        message: 'Specializations fetched successfully',
        data: paginate(specializations, body.page, body.size || 100),
      });
    });
    return true;
  }

  return false;
}

function handleMedicineRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/medicine/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const search = String(body.search || '')
        .toLowerCase()
        .trim();
      let medicines = db.medicines.filter(
        (item) => !body.hospitalId || item.hospitalId === body.hospitalId
      );
      if (search) {
        medicines = medicines.filter(
          (item) =>
            matchSearchValue(item.name, search) ||
            matchSearchValue(item.genericName, search) ||
            matchSearchValue(item.manufacturer, search) ||
            matchSearchValue(item.category, search)
        );
      }

      sendJson(
        res,
        200,
        paginate(
          medicines.map((medicine) => serializeMedicine(db, medicine)),
          body.page,
          body.size
        )
      );
    });
    return true;
  }

  const medicineByIdMatch = pathname.match(/^\/hms\/api\/medicine\/([^/]+)$/);
  if (medicineByIdMatch && req.method === 'GET') {
    const medicine = db.medicines.find((item) => item.id === medicineByIdMatch[1]);
    if (!medicine) {
      sendJson(res, 404, { success: false, message: 'Medicine not found' });
      return true;
    }
    sendJson(res, 200, { success: true, data: serializeMedicine(db, medicine) });
    return true;
  }

  if (pathname === '/hms/api/medicine/register' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const category = getCommonByCode(db, 'MEDICINE_CATEGORY', body.category);
      const newMedicine = {
        id: createId('MED'),
        hospitalId: body.hospitalId,
        name: body.name,
        description: body.description || '',
        genericName: body.genericName,
        manufacturer: body.manufacturer,
        category: category?.commonDesc || body.category,
        activeBatches: [
          {
            batchId: createId('BATCH'),
            batchNumber: body.batchNumber,
            expiryDate: body.expiryDate,
            remainingQuantity: Number(body.quantity) || 0,
            previousQuantity: Number(body.quantity) || 0,
            purchaseDate: body.purchaseDate,
            sellPrice: Number(body.sellPrice) || 0,
            taxes: (body.taxes || []).map((tax) => ({ taxId: tax.id, taxCode: tax.taxCode })),
            totalTaxAmount: 0,
            netAmount: Number(body.sellPrice) || 0,
            expired: false,
            lowStock: Number(body.quantity) <= 10,
          },
        ],
        transactions: [],
      };
      db.medicines.unshift(newMedicine);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Medicine created successfully',
        data: serializeMedicine(db, newMedicine),
      });
    });
    return true;
  }

  const medicineUpdateMatch = pathname.match(/^\/hms\/api\/medicine\/update\/([^/]+)$/);
  if (medicineUpdateMatch && req.method === 'PUT') {
    parseBody(req).then((body) => {
      const index = db.medicines.findIndex((item) => item.id === medicineUpdateMatch[1]);
      if (index === -1) {
        sendJson(res, 404, { success: false, message: 'Medicine not found' });
        return;
      }

      const category = getCommonByCode(db, 'MEDICINE_CATEGORY', body.category);
      db.medicines[index] = {
        ...db.medicines[index],
        hospitalId: body.hospitalId || db.medicines[index].hospitalId,
        name: body.name,
        description: body.description || '',
        genericName: body.genericName,
        manufacturer: body.manufacturer,
        category: category?.commonDesc || body.category,
        activeBatches: [
          {
            batchId: db.medicines[index].activeBatches?.[0]?.batchId || createId('BATCH'),
            batchNumber: body.batchNumber,
            expiryDate: body.expiryDate,
            remainingQuantity: Number(body.quantity) || 0,
            previousQuantity: Number(body.quantity) || 0,
            purchaseDate: body.purchaseDate,
            sellPrice: Number(body.sellPrice) || 0,
            taxes: (body.taxes || []).map((tax) => ({ taxId: tax.id, taxCode: tax.taxCode })),
            totalTaxAmount: 0,
            netAmount: Number(body.sellPrice) || 0,
            expired: false,
            lowStock: Number(body.quantity) <= 10,
          },
        ],
      };
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Medicine updated successfully',
        data: serializeMedicine(db, db.medicines[index]),
      });
    });
    return true;
  }

  return false;
}

function handleAppointmentRoutes(req, res, db, pathname) {
  if (pathname === '/hms/api/appointment/search' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const search = String(body.search || '')
        .toLowerCase()
        .trim();
      let appointments = db.appointments.filter(
        (item) => !body.hospitalId || item.hospitalId === body.hospitalId
      );

      if (body.appointmentDate) {
        appointments = appointments.filter((item) => item.appointmentDate === body.appointmentDate);
      }

      if (body.status) {
        appointments = appointments.filter(
          (item) => String(item.status).toLowerCase() === String(body.status).toLowerCase()
        );
      }

      if (search) {
        appointments = appointments.filter((item) => {
          const patient = db.patients.find((patientItem) => patientItem.id === item.patientId);
          const doctor = db.doctors.find((doctorItem) => doctorItem.id === item.doctorId);
          return (
            matchSearchValue(item.reason, search) ||
            matchSearchValue(patient?.firstName, search) ||
            matchSearchValue(patient?.lastName, search) ||
            matchSearchValue(doctor?.firstName, search) ||
            matchSearchValue(doctor?.lastName, search)
          );
        });
      }

      sendJson(
        res,
        200,
        paginate(
          appointments.map((appointment) => serializeAppointment(db, appointment)),
          body.page,
          body.size
        )
      );
    });
    return true;
  }

  const appointmentByIdMatch = pathname.match(/^\/hms\/api\/appointment\/([^/]+)$/);
  if (appointmentByIdMatch && req.method === 'GET') {
    const appointment = db.appointments.find((item) => item.id === appointmentByIdMatch[1]);
    if (!appointment) {
      sendJson(res, 404, { success: false, message: 'Appointment not found' });
      return true;
    }
    sendJson(res, 200, { success: true, data: serializeAppointment(db, appointment) });
    return true;
  }

  if (pathname === '/hms/api/appointment/register' && req.method === 'POST') {
    parseBody(req).then((body) => {
      const newAppointment = {
        id: createId('APT'),
        hospitalId: body.hospitalId,
        patientId: body.patientId,
        doctorId: body.doctorId,
        appointmentDate: body.appointmentDate,
        appointmentTime: body.appointmentTime,
        status: body.appointmentStatusCode || 'scheduled',
        reason: body.reason,
        notes: body.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.appointments.unshift(newAppointment);
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Appointment created successfully',
        data: serializeAppointment(db, newAppointment),
      });
    });
    return true;
  }

  const appointmentUpdateMatch = pathname.match(/^\/hms\/api\/appointment\/update\/([^/]+)$/);
  if (appointmentUpdateMatch && req.method === 'PUT') {
    parseBody(req).then((body) => {
      const index = db.appointments.findIndex((item) => item.id === appointmentUpdateMatch[1]);
      if (index === -1) {
        sendJson(res, 404, { success: false, message: 'Appointment not found' });
        return;
      }

      db.appointments[index] = {
        ...db.appointments[index],
        hospitalId: body.hospitalId || db.appointments[index].hospitalId,
        patientId: body.patientId,
        doctorId: body.doctorId,
        appointmentDate: body.appointmentDate,
        appointmentTime: body.appointmentTime,
        status: body.appointmentStatusCode || body.status || db.appointments[index].status,
        reason: body.reason,
        notes: body.notes || '',
        updatedAt: new Date().toISOString(),
      };
      writeDb(db);
      sendJson(res, 200, {
        success: true,
        message: 'Appointment updated successfully',
        data: serializeAppointment(db, db.appointments[index]),
      });
    });
    return true;
  }

  const appointmentCountMatch = pathname.match(
    /^\/hms\/api\/appointment\/search\/([^/]+)\/([^/]+)\/count$/
  );
  if (appointmentCountMatch && req.method === 'GET') {
    const count = db.appointments.filter(
      (item) =>
        item.hospitalId === appointmentCountMatch[1] &&
        item.appointmentDate === appointmentCountMatch[2]
    ).length;
    sendJson(res, 200, { success: true, data: count });
    return true;
  }

  const appointmentStatusCountMatch = pathname.match(
    /^\/hms\/api\/appointment\/search\/([^/]+)\/([^/]+)\/([^/]+)\/count$/
  );
  if (appointmentStatusCountMatch && req.method === 'GET') {
    const count = db.appointments.filter(
      (item) =>
        item.hospitalId === appointmentStatusCountMatch[1] &&
        item.appointmentDate === appointmentStatusCountMatch[2] &&
        String(item.status).toLowerCase() === String(appointmentStatusCountMatch[3]).toLowerCase()
    ).length;
    sendJson(res, 200, { success: true, data: count });
    return true;
  }

  const appointmentMonthMatch = pathname.match(
    /^\/hms\/api\/appointment\/search\/([^/]+)\/(\d{4})\/(\d{1,2})\/status\/count$/
  );
  if (appointmentMonthMatch && req.method === 'GET') {
    const hospitalId = appointmentMonthMatch[1];
    const year = Number(appointmentMonthMatch[2]);
    const month = Number(appointmentMonthMatch[3]);
    const monthlyAppointments = db.appointments.filter((item) => {
      const [itemYear, itemMonth] = item.appointmentDate.split('-').map(Number);
      return item.hospitalId === hospitalId && itemYear === year && itemMonth === month;
    });

    const grouped = {};
    monthlyAppointments.forEach((item) => {
      if (!grouped[item.appointmentDate]) {
        grouped[item.appointmentDate] = {};
      }
      grouped[item.appointmentDate][item.status] =
        (grouped[item.appointmentDate][item.status] || 0) + 1;
    });

    const data = Object.entries(grouped).map(([date, counts]) => ({
      date,
      countList: Object.entries(counts).map(([status, count]) => ({ status, count })),
    }));

    sendJson(res, 200, { success: true, data });
    return true;
  }

  return false;
}

function routeHandler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === '/health') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  const db = readDb();

  if (handleAuthRoutes(req, res, db, pathname)) return;

  const user = requireAuth(req, res, db);
  if (!user) return;

  if (handleGeneralRoutes(req, res, db, pathname, url, user)) return;
  if (handlePatientRoutes(req, res, db, pathname)) return;
  if (handleDoctorRoutes(req, res, db, pathname)) return;
  if (handleDepartmentRoutes(req, res, db, pathname)) return;
  if (handleMedicineRoutes(req, res, db, pathname)) return;
  if (handleAppointmentRoutes(req, res, db, pathname)) return;

  sendJson(res, 404, { success: false, message: `Route not found: ${method} ${pathname}` });
}

const server = http.createServer((req, res) => {
  routeHandler(req, res);
});

server.listen(PORT, () => {
  console.log(`Local hospital API running at http://localhost:${PORT}`);
});
