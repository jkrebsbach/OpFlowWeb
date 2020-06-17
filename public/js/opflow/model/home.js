define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

// Private members
function home() {
    return {
    };
}

// Public API
    return {
        getVendorPortal: function (successCallback) {
            opflowXhr.get(
                '/api/user/vendorPortal',
                {
                },
                successCallback
            );
        },
        getDashboard: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/homeDashboard',
                {
                },
                successCallback
            );
        },
        getImplementationAttachment: function (attachmentId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/implementationAttachment?' + $.param({
                    attachmentId: attachmentId
                }),
                {
                },
                successCallback
            );
        },

        getProposalNotes: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/proposedTray/' + trayProposalId,
                {
                },
                successCallback
            );
        },
        getProfileVendorSupply: function (procedureProfileId, successCallback) {
            opflowXhr.get(
                '/api/procedureProfile/vendorSupply/' + procedureProfileId,
                {
                },
                successCallback
            );
        },
        updateProposalNotes: function (trayProposalId, notes, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/proposalNotes/' + trayProposalId,
                {
                    Notes: notes
                },
                successCallback
            );
        },
        updateVendorLocation: function (locationId, successCallback) {
            opflowXhr.post(
                '/api/user/vendorLocation/' + locationId,
                {
                },
                successCallback
            );
        },
        updateUserSettings: function (userSettings, successCallback) {
            opflowXhr.post(
                '/api/user/userSettings',
                {
                    UserSettings: userSettings
                },
                successCallback
            );
        },
        cardVariance: function (cardId, successCallback) {
            opflowXhr.post(
                '/api/user/cardVariance',
                {
                    CardID: cardId
                },
                successCallback
            );
        },
        getSurgeries: function (cardId, locationId, successCallback) {
            opflowXhr.get(
                '/api/user/vendorSurgeries/' + cardId,
                {
                    LocationID: locationId
                },
                successCallback
            );
        },
        assignSurgeonOpp: function (procedureProfileId, surgeonId, successCallback) {
            opflowXhr.put(
                '/api/user/surgeonProfile/' + procedureProfileId,
                {
                    SurgeonID: surgeonId
                },
                successCallback
            );
        },
        getVendorSurgeons: function (locationId, successCallback) {
            opflowXhr.get(
                '/api/user/vendorSurgeons/' + locationId,
                {
                },
                successCallback
            );
        },
        getVendorCardExport: function (cardId, locationId, successCallback) {
            opflowXhr.getFile(
                '/api/user/vendorCard/' + cardId,
                {
                    LocationID: locationId
                },
                successCallback
            );
        },
        renameVendorCard: function (cardId, locationId, cardName, successCallback) {
            opflowXhr.post(
                '/api/user/vendorCard',
                {
                    CardID: cardId,
                    LocationID: locationId,
                    CardName: cardName
                },
                successCallback
            );
        },
        replicateVendorCard: function (cardId, locationId, cardName, surgeonId, procedureProfileId, successCallback) {
            opflowXhr.post(
                '/api/user/replicateCard',
                {
                    CardID: cardId,
                    LocationID: locationId,
                    CardName: cardName,
                    SurgeonID: surgeonId,
                    ProcedureProfileID: procedureProfileId
                },
                successCallback
            );
        },
        createVendorProvider: function (provider, successCallback) {
            opflowXhr.post(
                '/api/user/vendorProvider',
                {
                    Provider: provider
                },
                successCallback
            );
        },
        createVendorLocation: function (providerId, location, street, city, state, zip, successCallback) {
            opflowXhr.post(
                '/api/user/vendorLocation',
                {
                    ProviderID: providerId,
                    Location: location,
                    Street: street,
                    City: city,
                    State: state,
                    Zip: zip
                },
                successCallback
            );
        }
    };
});