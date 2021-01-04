define([
    'jquery',
    'opflow/model/opflowxhr'
], function (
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
        getReports: function (successCallback) {
            opflowXhr.get(
                '/api/administration/reports',
                {
                },
                successCallback
            );
        },

        procedureMix: function (specialtyId, surgeonId, trayId, itemId, cardCategoryId, successCallback) {
            opflowXhr.post(
                '/api/administration/procedureMix',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId
                },
                successCallback
            );
        },

        procedureMixExport: function (specialtyId, surgeonId, trayId, itemId, cardCategoryId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/administration/procedureMix/' + type,
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    itemId: itemId,
                    cardCategoryId: cardCategoryId,
                    Timezone: - 1 * (new Date().getTimezoneOffset())
                },
                successCallback
            );
        }

    };
});