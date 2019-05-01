define([
    'jquery',
    'opflow/model/opflowxhr'
], function(
    $,
    opflowXhr
    ) {

    // Private members
    function analytics() {
        return {
        };
    }

    // Public API
    return {
        getReports: function(successCallback) {
            opflowXhr.get(
                '/api/analytics',
                {
                },
                successCallback
            );
        },

        countSummary: function(specialtyId, surgeonId, roomGroupId, cardId, successCallback) {
            opflowXhr.get(
                '/api/analytics/countSummary',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId
                },
                successCallback
            );
        },

        countSummaryByCard: function(specialtyId, surgeonId, roomGroupId, cardId, successCallback) {
            opflowXhr.get(
                '/api/analytics/countSummaryByCard',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId
                },
                successCallback
            );
        },

        trayRationalization: function(specialtyId, surgeonId, trayId, successCallback) {
            opflowXhr.get(
                '/api/analytics/trayRationalization',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId
                },
                successCallback
            );
        }
    };
});