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
            opflowXhr.put(
                '/api/user/vendorLocation/' + locationId,
                {
                },
                successCallback
            );
        },
        assignSurgeonOpp: function (procedureProfileId, surgeonId, instrumentId, successCallback) {
            opflowXhr.put(
                '/api/user/surgeonProfile/' + procedureProfileId,
                {
                    SurgeonID: surgeonId,
                    InstrumentID: instrumentId
                },
                successCallback
            );
        }
    };
});