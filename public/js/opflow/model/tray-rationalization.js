define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayRationalization: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayRationalization',
                {
                },
                successCallback
            );
        },

        getProposedTrays: function(successCallback) {
            opflowXhr.get(
                '/api/trayproposal/proposedTray',
                {
                },
                successCallback
            );
            
        },

        getManageProposedTray: function(proposedTrayId, overlapPcnt, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/proposedTray/' + proposedTrayId + '?' + $.param({
                    overlapPcnt: overlapPcnt
                }),
                {
                },
                successCallback
            );
        },

        getProposedTrayExport: function(proposedTrayId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/proposedTray/csv/' + proposedTrayId,
                {
                },
                successCallback
            );
        },

        getCardListExport: function(proposedTrayId, trays, successCallback) {
            opflowXhr.putFileRequest(
                '/api/trayproposal/cardList/csv/' + proposedTrayId,
                {
                    Trays: trays
                },
                successCallback
            );
        },

        getProposedTrayDetail: function(cardId, trayId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/proposedTrayDetail/csv?' + $.param({
                    cardId: cardId,
                    trayId: trayId
                }),
                {
                },
                successCallback
            );
        },

        searchCases: function (surgeonUserId, specialtyId, trayId, cardId, serviceDate, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/searchCases',
                {
                    surgeonUserId: surgeonUserId,
                    specialtyId: specialtyId,
                    trayId: trayId,
                    cardId: cardId,
                    serviceDate: serviceDate
                },
                successCallback
            );
        },
        
        trayRationalizationConfig: function (specialties, trays, surgeons, cards, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationConfig',
                {
                    Specialties: specialties,
                    Trays: trays,
                    Surgeons: surgeons,
                    Cards: cards
                },
                successCallback
            );
        },
        
        trayRationalizationCompare: function (trayId, overlap, buffer, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationCompare',
                {
                    TrayID: trayId,
                    Overlap: overlap,
                    Buffer: buffer
                },
                successCallback
            );
        },
        
        trayRationalizationDetail: function (cardId, trayId, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationDetail',
                {
                    CardID: cardId,
                    TrayID: trayId
                },
                successCallback
            );
        },
        
        trayRationalizationOverlap: function (proposedTrayId, trays, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationOverlap?' + $.param({
                    proposedTrayId: proposedTrayId
                }),
                {
                    Trays: trays
                },
                successCallback
            );
        },
        
        surgeonCards: function (surgeons, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/surgeonCards',
                {
                    Surgeons: surgeons
                },
                successCallback
            );
        },

        updateTrayProposal: function(proposedTrayId, trayName, status, successCallback) {
            opflowXhr.put(
                '/api/trayproposal/proposedTray?' + $.param({
                    proposedTrayId: proposedTrayId
                }),
                {
                    TrayName: trayName,
                    Status: status
                },
                successCallback
            );
        },

        addProposedTrayItems: function(proposedTrayId, trayName, instruments, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/proposedTray?' + $.param({
                    proposedTrayId: proposedTrayId
                }),
                {
                    TrayName: trayName,
                    Instruments: instruments
                },
                successCallback
            );
        }
    };
});