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

        procedureMix: function (specialtyId, surgeonId, trayId, itemId, cardCategoryId, locationId, successCallback) {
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

        procedureMixExport: function (specialtyId, surgeonId, trayId, itemId, cardCategoryId, locationId, type, successCallback) {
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
        },

        trayConcordance: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, showMax, label, order, locationId, successCallback) {
            opflowXhr.post(
                '/api/administration/trayConcordance',
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeID: trayTypeId,
                    vendorTray: vendorTray,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    ShowMax: showMax,
                    Label: label,
                    Order: order,
                    LocationID: locationId
                },
                successCallback
            );
        },

        trayConcordanceExport: function (specialtyId, surgeonId, procedureId, trayId,
            trayTypeId, vendorTray, cardCategoryId, cardId, metricId,
            instruments, showMax, label, order, locationId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/administration/trayConcordance/' + type,
                {
                    SpecialtyID: specialtyId,
                    SurgeonID: surgeonId,
                    ProcedureID: procedureId,
                    TrayID: trayId,
                    TrayTypeID: trayTypeId,
                    vendorTray: vendorTray,
                    CardCategoryID: cardCategoryId,
                    CardID: cardId,
                    MetricID: metricId,
                    Instruments: instruments,
                    ShowMax: showMax,
                    Label: label,
                    Order: order,
                    Timezone: - 1 * (new Date().getTimezoneOffset()),
                    LocationID: locationId
                },
                successCallback
            );
        }

    };
});