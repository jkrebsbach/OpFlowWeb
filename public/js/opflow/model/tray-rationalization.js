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

        getProposedTrayDetail: function(specialtyId, cardId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/proposedTrayDetail/csv?' + $.param({
                    specialtyId: specialtyId,
                    cardId: cardId
                }),
                {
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
        
        trayRationalizationDetail: function (specialtyId, cardId, successCallback) {
            opflowXhr.post(
                '/api/trayproposal/trayRationalizationDetail',
                {
                    SpecialtyID: specialtyId,
                    CardID: cardId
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