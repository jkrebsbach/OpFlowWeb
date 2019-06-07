define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function item() {
        return {
            ItemId: null,
            ItemDescription: null
        };
    }

    // Public API
    return {

        new: function () {
            return item();
        },

        find: function (itemType, trayId, countNeeded, successCallback) {
            opflowXhr.get(
                '/api/item',
                {
                    itemType: itemType,
                    trayId: trayId,
                    countNeeded: countNeeded
                },
                successCallback
            );
        },

        getInstruments: function (successCallback) {
            opflowXhr.get(
                '/api/item/instruments',
                {
                },
                successCallback
            );
        },

        getTrayItems: function (trayId, successCallback) {
            opflowXhr.get(
                '/api/item/trayItems',
                {
                    trayId: trayId
                },
                successCallback
            );
        },

        getTrayExport: function (surgeryId, trayId, itemType, successCallback) {
            opflowXhr.getFile(
                '/api/item/trayExport',
                {
                    surgeryId: surgeryId,
                    trayId: trayId,
                    itemType: itemType
                },
                successCallback
            );
        },

        getCollectionTrays: function(itemId, successCallback) {
            opflowXhr.get(
                '/api/item/collectionTrays',
                {
                    itemId: itemId
                },
                successCallback
            );
        },

        getTrayQuestions: function(itemId, successCallback) {
            opflowXhr.get(
                '/api/item/trayQuestions',
                {
                    itemId: itemId
                },
                successCallback
            );
        },

        addToCard: function(cardId, itemId, openQty, holdQty, successCallback) {
            opflowXhr.put(
                '/api/card/cardItem?cardId=' + cardId + '&itemId=' + itemId,
                {
                    OpenQty: openQty,
                    HoldQty: holdQty
                },
                successCallback
            );
        },

        createTrayInstrument: function(trayId, instruments, successCallback) {
            opflowXhr.put(
                '/api/item/trayInstrument?trayId=' + trayId,
                {
                    Instruments: instruments
                },
                successCallback
            );
        }
    };
});