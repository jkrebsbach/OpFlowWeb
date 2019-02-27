define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Administration object.
         * @return Administration
         */
        new: function () {
            return administration();
        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        getImportTypes: function (successCallback) {
            opflowXhr.get(
                '/api/administration/importTypes',
                {
                },
                successCallback
            );
        },

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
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
        
        getTrayRationalization: function (successCallback) {
            opflowXhr.get(
                '/api/administration/trayRationalization',
                {
                },
                successCallback
            );
        },
        
        getTrayRationalizationConfig: function (successCallback) {
            opflowXhr.get(
                '/api/administration/trayRationalizationConfig',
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

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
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

        /**
         * Passes the Surgery object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        putFile: function (importTypeId, filePayload, successCallback) {
            opflowXhr.putFile(
                '/api/administration/importFile?' + $.param(
                    {
                        importTypeId: importTypeId
                    }),
                filePayload,
                successCallback
            );
        }
    };
});