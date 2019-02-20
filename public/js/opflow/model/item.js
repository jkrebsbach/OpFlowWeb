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

        /**
         * Returns an empty Item object.
         * @return Item
         */
        new: function () {
            return item();
        },

        /**
         * Passes an array of Card objects to the success callback.
         * @param itemType Optional (string/nullable) - filter on an item type
         * @param trayId Optional (int/nullable) - filter on a particular tray
         * @param countNeeded Optional (true/false/null) - filter only items needing counts
         * @param function successCallback
         */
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

        /**
         * Pass a list of surgery items for the card to the success callback
         * @param id
         * @param successCallback
         */
        getTrayItems: function (trayId, successCallback) {
            opflowXhr.get(
                '/api/item/trayItems',
                {
                    trayId: trayId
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

        /**
         * Adds the specified item to the specified card and updates the open and hold quantities.
         * @param cardId
         * @param itemId
         * @param openQty
         * @param holdQty
         * @param successCallback
         */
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

        /**
         * Saves the provided card object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function (cardObject, successCallback) {

        },

        /**
         * Deletes the card having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function (id, successCallback) {

        }
    };
});