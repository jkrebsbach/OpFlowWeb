define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function internal() {
        return {
        };
    }

    // Public API
    return {

        new: function () {
            return internal();
        },

        getSetup: function (successCallback) {
            opflowXhr.get(
                '/api/internal/setup',
                {
                },
                successCallback
            );
        },

        setLocation: function (providerId, locationId, successCallback) {
            opflowXhr.put(
                '/api/internal/userLocation?' + $.param({
                    providerId: providerId,
                    locationId: locationId
                }),
                {
                },
                successCallback
            );
        },

        addLocation: function (provider, location, successCallback) {
            opflowXhr.post(
                '/api/internal/location',
                {
                    Provider: provider,
                    Location: location
                },
                successCallback
            );
        },

        updateLocation: function (locationId,
            trayHigh, trayMed, trayLow,
            surgeonHigh, surgeonMed, surgeonLow,
            auditHigh, auditMed, auditLow,
            dailyTarget, successCallback) {
            opflowXhr.put(
                '/api/internal/location/' + locationId,
                {
                    TrayHigh: trayHigh,
                    TrayMed: trayMed,
                    TrayLow: trayLow,
                    SurgeonHigh: surgeonHigh,
                    SurgeonMed: surgeonMed,
                    SurgeonLow: surgeonLow,
                    AuditHigh: auditHigh,
                    AuditMed: auditMed,
                    AuditLow: auditLow,
                    DailyTarget: dailyTarget
                },
                successCallback
            );
        },

        initializeLocation: function (locationId, successCallback) {
            opflowXhr.post(
                '/api/internal/initializeLocation/' +locationId,
                {
                },
                successCallback
            );
        },

        getCommunicationSummary: function (locationId, successCallback) {
            opflowXhr.get(
                '/api/internal/communicationScreen',
                {
                    locationId: locationId
                },
                successCallback
            );
        },

        getCommunicationHistory: function (locationId,
            phaseId, trayProposalIds, specialtyIds, userIds, successCallback) {
            opflowXhr.post(
                '/api/internal/communication',
                {
                    locationId: locationId,
                    phaseId: phaseId,
                    trayProposalIds: trayProposalIds,
                    specialtyIds: specialtyIds,
                    userIds: userIds
                },
                successCallback
            );
        },

        insertCommunicationHistory: function (location, phase, activity, tray, sentDate, audience, method, successCallback) {
            opflowXhr.post(
                '/api/internal/communicationHistory',
                {
                    location: location,
                    phase: phase,
                    activity: activity,
                    tray: tray,
                    sentDate: sentDate,
                    audience: audience,
                    method: method
                },
                successCallback
            );
        },

        updateCommunicationComments: function (locationId, historyId, sentDate, comments, successCallback) {
            opflowXhr.post(
                '/api/internal/communicationComments?' + $.param({
                    locationId: locationId,
                    historyId: historyId
                }),
                {
                    sentDate: sentDate,
                    comments: comments
                },
                successCallback
            );
        },
        
        searchUsersByOption: function (nameSearchText, roleId, specialtyId, successCallback) {
            opflowXhr.get(
                '/api/internal/searchUsers',
                {
                    nameSearchText: nameSearchText,
                    roleId: roleId,
                    specialtyId: specialtyId
                },
                successCallback
            );
        },

        updateMasterSpecialty: function (specialtyId, specialtyName, successCallback) {
            opflowXhr.put(
                '/api/internal/specialty/' + specialtyId,
                {
                    SpecialtyName: specialtyName
                },
                successCallback
            );
        },

        createMasterSpecialty: function (specialtyName, successCallback) {
            opflowXhr.post(
                '/api/internal/specialty',
                {
                    SpecialtyName: specialtyName
                },
                successCallback
            );
        },

        deleteMasterSpecialty: function (specialtyId, successCallback) {
            opflowXhr.delete(
                '/api/internal/specialty/' + specialtyId,
                {
                },
                successCallback
            );
        },
        
        getRoles: function (successCallback) {
            opflowXhr.get(
                '/api/internal/roles',
                {
                },
                successCallback
            );
        },
        
        getVendors: function (successCallback) {
            opflowXhr.get(
                '/api/internal/vendors',
                {
                },
                successCallback
            );
        },

        updateUser: function (userId, fname, lname, initials, title, email, phone, roleId, vendorId, specialtyId, successCallback) {
            opflowXhr.put(
                '/api/user?' + $.param(
                    {
                        userId: userId
                    }
                ),
                {
                    RoleID: roleId,
                    VendorID: vendorId,
                    SpecialtyID: specialtyId,
                    Initials: initials,
                    FirstName: fname,
                    LastName: lname,
                    Email: email,
                    Title: title,
                    CellPhone: phone
                },
                successCallback
            );
        }
    };
});