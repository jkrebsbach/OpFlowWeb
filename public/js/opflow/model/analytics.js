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