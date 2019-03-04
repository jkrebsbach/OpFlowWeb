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
                '/api/administration/trayRationalization',
                {
                },
                successCallback
            );
        },

        getManageProposedTray: function(proposedTrayId, successCallback) {
            opflowXhr.get(
                '/api/administration/proposedTray/' + proposedTrayId,
                {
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
        
        trayRationalizationCompare: function (trayId, overlap, buffer, successCallback) {
            opflowXhr.post(
                '/api/administration/trayRationalizationCompare',
                {
                    TrayID: trayId,
                    Overlap: overlap,
                    Buffer: buffer
                },
                successCallback
            );
        },
        
        trayRationalizationDetail: function (cardId, successCallback) {
            opflowXhr.post(
                '/api/administration/trayRationalizationDetail',
                {
                    CardID: cardId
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

        addProposedTrayItems: function(proposedTrayId, trayName, instruments, successCallback) {
            opflowXhr.post(
                '/api/administration/proposedTray?' + $.param({
                    proposedTrayId: proposedTrayId
                }),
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
        }
    };
});