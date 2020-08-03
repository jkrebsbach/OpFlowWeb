define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {

        new: function () {
            return administration();
        },

        getImportTypes: function (successCallback) {
            opflowXhr.get(
                '/api/administration/importTypes',
                {
                },
                successCallback
            );
        },

        getImportDetails: function (importTypeId, successCallback) {
            opflowXhr.get(
                '/api/administration/importDetails',
                {
                    importTypeId: importTypeId
                },
                successCallback
            );
        },

        getImportMessages: function(importLogId, successCallback) {
            opflowXhr.get(
                '/api/administration/importMessages',
                {
                    importLogId: importLogId
                },
                successCallback
            );
        },

        getDownloadSample: function (importTypeId, successCallback) {
            opflowXhr.getFile(
                '/api/administration/sample/' + importTypeId,
                {
                },
                successCallback
            );
        },

        getVendorTrayHistory: function (specialtyId, userId, cardId, 
            beginDate, endDate, itemId, questions, successCallback) {
            opflowXhr.post(
                '/api/administration/trayHistory?' + $.param(
                {
                    specialtyId: specialtyId,
                    userId: userId,
                    cardId: cardId,
                    beginDate: beginDate,
                    endDate: endDate,
                    itemId: itemId
                }),
                {
                    Questions: questions
                },
                successCallback
            );
        },

        caseOverview: function (beginDate, endDate, specialtyId, bundleId, successCallback) {
            opflowXhr.get(
                '/api/administration/caseOverview?' + $.param(
                    {
                        beginDate: beginDate,
                        endDate: endDate,
                        specialtyId: specialtyId,
                        bundleId: bundleId
                    }),
                {},
                successCallback
            );
        },

        putFile: function (importTypeId, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/administration/importFile?' + $.param(
                    {
                        importTypeId: importTypeId
                    }),
                filePayload,
                successCallback
            );
        },

        getExportData: function (successCallback) {
            opflowXhr.get(
                '/api/administration/exportData',
                {
                },
                successCallback
            );
        },

        getDataExport: function (startDate, endDate, specialtyId, userId, cardId,
            itemId, locationId, cardCategoryId, countType, includeColumns, exportType, successCallback) {
            opflowXhr.putFileRequest(
                '/api/administration/export/' + exportType,
                {
                    StartDate: startDate,
                    EndDate: endDate,
                    SpecialtyID: specialtyId,
                    UserID: userId,
                    CardID: cardId,
                    ItemID: itemId,
                    LocationID: locationId,
                    CardCategoryID: cardCategoryId,
                    CountType: countType,
                    includeColumns: includeColumns
                },
                successCallback
            );
        },
    };
});