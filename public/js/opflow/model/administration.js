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
        
        surgeonCards: function (surgeons, successCallback) {
            opflowXhr.post(
                '/api/administration/surgeonCards',
                {
                    Surgeons: surgeons
                },
                successCallback
            );
        },
        
        trayRationalizationConfig: function (specialties, trays, surgeons, cards, successCallback) {
            opflowXhr.post(
                '/api/administration/trayRationalizationConfig',
                {
                    Specialties: specialties,
                    Trays: trays,
                    Surgeons: surgeons,
                    Cards: cards
                },
                successCallback
            );
        },
        
        trayRationalizationCompare: function (trayProposalId, overlap, buffer, successCallback) {
            opflowXhr.post(
                '/api/administration/trayRationalizationCompare',
                {
                    TrayProposalID: trayProposalId,
                    Overlap: overlap,
                    Buffer: buffer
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

        newProposedTray: function(trayName, instruments, successCallback) {
            opflowXhr.post(
                '/api/administration/proposedTray',
                {
                    TrayName: trayName,
                    Instruments: instruments
                },
                successCallback
            );
        },

        getProposedTrays: function(successCallback) {
            opflowXhr.get(
                '/api/administration/proposedTray',
                {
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