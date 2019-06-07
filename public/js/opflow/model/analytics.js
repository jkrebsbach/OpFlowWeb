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

        countSummary: function(specialtyId, surgeonId, roomGroupId, cardId, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/countSummary',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId,
                    order: order
                },
                successCallback
            );
        },

        countSummaryByCard: function(specialtyId, surgeonId, roomGroupId, cardId, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/countSummaryByCard',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    roomGroupId: roomGroupId,
                    cardId: cardId,
                    order: order
                },
                successCallback
            );
        },

        trayRationalization: function(specialtyId, surgeonId, trayId, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/trayRationalization',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    trayId: trayId,
                    order: order
                },
                successCallback
            );
        },

        instrumentUsage: function(specialtyId, surgeonId, categoryId, procedureId, cpt, trayId, order, group, successCallback) {
            opflowXhr.post(
                '/api/analytics/instrumentUsage',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    CategoryID: categoryId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    Cpt: cpt,
                    Order: order,
                    Group: group
                },
                successCallback
            );
        },

        concordanceReport: function(specialtyId, surgeonId, procedureId, trayId, order, successCallback) {
            opflowXhr.post(
                '/api/analytics/concordanceReport',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    Order: order
                },
                successCallback
            );
        }
    };
});