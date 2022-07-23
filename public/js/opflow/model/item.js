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

        getInstrumentExport: function (description, typeId, categoryId, successCallback) {
            opflowXhr.getFile(
                '/api/item/instrumentExport',
                {
                    description: description,
                    typeId: typeId,
                    categoryId: categoryId
                },
                successCallback
            );
        },

        getInstrumentsPaged: function (description, typeId, categoryId, pageId, successCallback) {
            opflowXhr.get(
                '/api/item/instrumentDetailsPaged',
                {
                    description: description,
                    typeId: typeId,
                    categoryId: categoryId,
                    pageId: pageId
                },
                successCallback
            );
        },

        getInstrumentTrays: function (instrumentId, successCallback) {
            opflowXhr.get(
                '/api/item/instrumentTrays',
                {
                    instrumentId: instrumentId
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

        getTrayAdmin: function (successCallback) {
            opflowXhr.get(
                '/api/item/trayAdmin',
                {
                },
                successCallback
            );
        },

        getTrayAdminDetail: function (trayId, successCallback) {
            opflowXhr.get(
                '/api/item/trayAdmin/' + trayId,
                {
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

        getInstrumentTypes: function (successCallback) {
            opflowXhr.get(
                '/api/item/instrumentType',
                {
                },
                successCallback
            );
        },

        getInstrumentCategories: function (successCallback) {
            opflowXhr.get(
                '/api/item/instrumentCategory',
                {
                },
                successCallback
            );
        },

        addComparableItem: function (status, itemId, relatedItemId, itemName, successCallback) {
            opflowXhr.put(
                '/api/item/comparableItem?' + $.param({
                    itemId: itemId
                }),
                {
                    status: status,
                    relatedItemId: relatedItemId,
                    itemName: itemName
                },
                successCallback
            );
        },

        addComparableInstrument: function (status, instrumentId, trayId, relatedInstrumentId, relatedTrayId, successCallback) {
            opflowXhr.put(
                '/api/item/comparableInstrument?' + $.param({
                    trayId: trayId,
                    instrumentId: instrumentId
                }),
                {
                    status: status,
                    relatedTrayId: relatedTrayId,
                    relatedInstrumentId: relatedInstrumentId
                },
                successCallback
            );
        },

        deleteComparableItem: function (comparableItemId, successCallback) {
            opflowXhr.delete(
                '/api/item/comparableItem?' + $.param({
                    comparableItemId: comparableItemId
                }),
                {
                },
                successCallback
            );
        },

        deleteComparableInstrument: function (comparableInstrumentId, successCallback) {
            opflowXhr.delete(
                '/api/item/comparableInstrument?' + $.param({
                    comparableInstrumentId: comparableInstrumentId
                }),
                {
                },
                successCallback
            );
        },

        addToCard: function(cardId, itemId, itemName, itemType, openQty, holdQty, successCallback) {
            opflowXhr.put(
                '/api/card/cardItem?cardId=' + cardId,
                {
                    ItemID: itemId,
                    ItemName: itemName,
                    ItemType: itemType,
                    OpenQty: openQty,
                    HoldQty: holdQty
                },
                successCallback
            );
        },

        createTray: function (trayName, productNbr, trayTypeId, successCallback) {
            opflowXhr.put(
                '/api/item/tray',
                {
                    TrayName: trayName,
                    ProductNbr: productNbr,
                    TrayTypeId: trayTypeId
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
        },

        addTrayInstrument: function (trayId, instrumentId, quantity, successCallback) {
            opflowXhr.put(
                '/api/item/trayInstrument/' + trayId + '?' + $.param({
                    instrumentId: instrumentId,
                    quantity: quantity
                }),
                {
                },
                successCallback
            );
        },

        deleteTrayInstrument: function (trayId, instrumentId, successCallback) {
            opflowXhr.delete(
                '/api/item/trayInstrument?' + $.param({
                    trayId: trayId,
                    instrumentId: instrumentId
                }),
                {
                },
                successCallback
            );
        },

        updateTray: function (itemId, vendorId, trayInstances, productNbr, trayTypeId, successCallback) {
            opflowXhr.post(
                '/api/item/tray/' + itemId + '?' + $.param({
                    VendorID: vendorId,
                    TrayInstances: trayInstances,
                    ProductNbr: productNbr,
                    TrayTypeId: trayTypeId
                }),
                {
                },
                successCallback
            );
        },

        updateInstrument: function (instrumentId, description, typeId, categoryId, successCallback) {
            opflowXhr.put(
                '/api/item/instrument/' + instrumentId,
                {
                    Description: description,
                    TypeID: typeId,
                    CategoryID: categoryId
                },
                successCallback
            );
        }
    };
});