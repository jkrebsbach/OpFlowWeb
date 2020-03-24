define([
    'jquery',
    'opflow/model/opflowxhr',
    'opflow/model/users'
], function(
    $,
    opflowXhr,
    users
    ) {

    // Private members
    function card() {
        return {
            CardId: null,
            ProcedureID: null,
            SpecialtyID: null,
            ProcedureDescription: null,
            CardDescription: null
        };
    }

    // Public API
    return {

        /**
         * Returns an array of all items required for the card list header
         * @param successCallback
         */
        fetchCardListHeaderDropdownsData: function (successCallback) {
            // only return surgeon role as users for dropdown
            users.searchUsers(null, 1, successCallback);
        },

        /**
         * Returns an empty Card object.
         * @return Card
         */
        new: function() {
            return card();
        },

        /**
         * Passes an array of Card objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {
            opflowXhr.get(
                '/api/card/list',
                {
                    userId: 1
                },
                successCallback
            );
        },

        /**
         * Passes an array of Card objects valid for the specified surgery to the success callback function.
         * The API returns the currently selected card for the surgery first, followed by the others.
         * @param successCallback
         */
        findBySurgery: function(surgeryId, successCallback) {
            opflowXhr.get(
                '/api/surgery/cards',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Find a list of all cards with the non-null parameters
         * @param userId
         * @param successCallback
         */
        search: function(specialtyId, userId, bundleId, successCallback) {
            opflowXhr.get(
                '/api/card/list',
                {
                    specialtyId: specialtyId,
                    userId: userId,
                    bundleId: bundleId
                },
                successCallback
            );
        },

        searchUsed: function(userIds, trayIds, cardCategoryIds, successCallback) {
            opflowXhr.post(
                '/api/card/listUsed',
                {
                    CategoryIDs: cardCategoryIds,
                    UserIDs: userIds,
                    TrayIDs: trayIds
                },
                successCallback
            );
        },

        /**
         * Passes the Card object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {
            opflowXhr.get(
                '/api/card',
                {
                    cardID: id
                },
                successCallback
            );
        },

        /**
         * Passes all details of the card object to the success callback.
         * @param cardId
         * @param successCallback
         */
        getDetails: function(cardId, successCallback) {
            opflowXhr.get(
                '/api/card/details?cardId=' + cardId,
                {},
                successCallback
            );
        },

        getUsageHistory: function (surgeryId, successCallback) {
            opflowXhr.get(
                '/api/card/usageHistory?surgeryId=' + surgeryId,
                {},
                successCallback
            );
        },

        getCardItems: function(cardId, successCallback) {
            opflowXhr.get(
                '/api/card/carditems',
                {
                    cardId: cardId
                },
                successCallback
            );
        },

        getCategories: function(successCallback) {
            opflowXhr.get(
                '/api/card/cardCategories',
                {
                },
                successCallback
            );
        },

        addProcedureProfileCpt: function (procedureProfileId, cptCode, successCallback) {
            opflowXhr.put(
                '/api/card/procedureProfileCpt?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    cptCode: cptCode
                }),
                {
                },
                successCallback
            );
        },

        addProcedureProfileTray: function (procedureProfileId, trayItemId, trayType, successCallback) {
            opflowXhr.put(
                '/api/card/procedureProfileTray?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    TrayItemId: trayItemId,
                    TrayType: trayType
                }),
                {
                },
                successCallback
            );
        },

        deleteProcedureProfileCpt: function (procedureProfileId, cptCode, successCallback) {
            opflowXhr.delete(
                '/api/card/procedureProfileCpt?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    cptCode: cptCode
                }),
                {
                },
                successCallback
            );
        },

        deleteProcedureProfileItem: function (procedureProfileId, itemType, itemId, successCallback) {
            opflowXhr.delete(
                '/api/card/procedureProfileItem?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    ItemType: itemType,
                    ItemID: itemId
                }),
                {
                },
                successCallback
            );
        },

        deleteProcedureProfileTrayInstrument: function (procedureProfileId, trayType, itemId, trayItemId, successCallback) {
            opflowXhr.delete(
                '/api/card/procedureProfileTrayInstrument?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    TrayType: trayType,
                    ItemID: itemId,
                    TrayItemID: trayItemId
                }),
                {
                },
                successCallback
            );
        },

        updateProcedureProfileDashboard: function (procedureProfileId, cards, trays, proposals, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileDashboard?' + $.param({
                    ProcedureProfileID: procedureProfileId
                }),
                {
                    cards: cards,
                    trays: trays,
                    proposals: proposals
                },
                successCallback
            );
        },

        updateProcedureProfileItem: function (procedureProfileId, itemType, itemId, category, quantity, successCallback) {
            opflowXhr.put(
                '/api/card/procedureProfileItem?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    ItemType: itemType,
                    ItemID: itemId,
                    Category: category,
                    Quantity: quantity
                }),
                {
                },
                successCallback
            );
        },

        updateProcedureProfileCard: function (procedureProfileId, cardId, successCallback) {
            opflowXhr.put(
                '/api/card/procedureProfileCard?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    CardID: cardId
                }),
                {
                },
                successCallback
            );
        },

        updateProcedureProfileTrayInstrument: function (procedureProfileId, trayType, itemId, trayItemId, categoryId, quantity, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileTrayInstrument?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    TrayType: trayType,
                    ItemID: itemId,
                    TrayItemID: trayItemId,
                    CategoryID: categoryId,
                    Quantity: quantity
                }),
                {
                },
                successCallback
            );
        },

        saveProcedureProfile: function (procedureProfileId, profileName, cardCategoryId, specialtyId, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfile?' + $.param({
                    ProcedureProfileID: procedureProfileId
                }),
                {
                    ProfileName: profileName,
                    CardCategoryID: cardCategoryId,
                    SpecialtyID: specialtyId
                },
                successCallback
            );
        },

        getProcedureProfiles: function (successCallback) {
            opflowXhr.get(
                '/api/card/procedureProfiles',
                {
                },
                successCallback
            );
        },

        getProcedureProfile: function (procedureProfileId, successCallback) {
            opflowXhr.get(
                '/api/card/procedureProfile',
                {
                    procedureProfileId: procedureProfileId
                },
                successCallback
            );
        },

        getProcedureProfileChart: function (procedureProfileId, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileChart/' + procedureProfileId,
                {},
                successCallback
            );
        },

        getProcedureProfileTrayAlignment: function (procedureProfileId, cardId, trayId, orderBy, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileTrayAlignment/' + procedureProfileId,
                {
                    CardID: cardId,
                    TrayID: trayId,
                    OrderBy: orderBy
                },
                successCallback
            );
        },

        getProcedureProfileSupplyAlignment: function (procedureProfileId, cardId, trayId, orderBy, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileSupplyAlignment/' + procedureProfileId,
                {
                    CardID: cardId,
                    TrayID: trayId,
                    OrderBy: orderBy
                },
                successCallback
            );
        },

        getProcedureProfileChartExport: function (procedureProfileId, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/card/procedureProfileChart/' + type + '/' + procedureProfileId,
                {},
                successCallback
            );
        },

        getProcedureProfileTrayAlignmentExport: function (procedureProfileId, cardId, trayId, orderBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/card/procedureProfileTrayAlignment/' + type + '/' + procedureProfileId,
                {
                    CardID: cardId,
                    TrayID: trayId,
                    OrderBy: orderBy
                },
                successCallback
            );
        },

        getProcedureProfileSupplyAlignmentExport: function (procedureProfileId, cardId, trayId, orderBy, type, successCallback) {
            opflowXhr.putFileRequest(
                '/api/card/procedureProfileSupplyAlignment/' + type + '/' + procedureProfileId,
                {
                    CardID: cardId,
                    TrayID: trayId,
                    OrderBy: orderBy
                },
                successCallback
            );
        },

        getProcedureProfileCompare: function (procedureProfileId, cards, trays, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileCompare?' + $.param({
                    procedureProfileId: procedureProfileId
                }),
                {
                    cards: cards,
                    trays: trays
                },
                successCallback
            );
        },

        getProcedureProfileVenn: function (procedureProfileId, cards, trays, successCallback) {
            opflowXhr.post(
                '/api/card/procedureProfileVenn?' + $.param({
                    procedureProfileId: procedureProfileId
                }),
                {
                    cards: cards,
                    trays: trays
                },
                successCallback
            );
        },

        getCptCodes: function (successCallback) {
            opflowXhr.get(
                '/api/card/cptCode',
                {
                },
                successCallback
            );
        },

        getEditFeedback: function (specialtyId, userId, cardId, beginDate, endDate,
            successCallback) {
            opflowXhr.get(
                '/api/card/feedback?' + $.param(
                {
                    specialtyId: specialtyId,
                    userId: userId,
                    cardId: cardId,
                    beginDate: beginDate,
                    endDate: endDate
                }),
                {
                },
                successCallback
            );
        },

        confirmFeedback: function (feedbackId, response, successCallback) {
            opflowXhr.post(
                '/api/card/feedback?feedbackId=' + feedbackId,
                {
                    Response: response
                },
                successCallback
            );
        },

        deleteCardItem: function (cardId, itemId, successCallback) {
            opflowXhr.delete(
                '/api/card/cardItem?' + $.param(
                    {
                        cardId: cardId,
                        itemId: itemId
                    }),
                {
                },
                successCallback
            );
        },

        addCardItem: function(cardId, itemId, openQty, holdQty, successCallback) {
            opflowXhr.put(
                '/api/card/cardItem?' + $.param(
                    {
                        cardId: cardId,
                        itemId: itemId
                    }
                ),
                {
                    OpenQty: openQty,
                    HoldQty: holdQty
                },
                successCallback
            );
        },

        getUsers: function(cardId, typeId, successCallback) {
            opflowXhr.get(
                '/api/card/users',
                {
                    cardId: cardId,
                    typeId: typeId
                },
                successCallback
            );
        },

        getBundleDefault: function (bundleId, userId, successCallback) {
            opflowXhr.get(
                '/api/card/bundledefault',
                {
                    bundleId: bundleId,
                    userId: userId
                },
                successCallback
            );
        },

        getImportSurgeons: function (successCallback) {
            opflowXhr.get(
                '/api/card/importSurgeons',
                {
                },
                successCallback
            );
        },

        getImportProcedures: function (importSurgeon, successCallback) {
            opflowXhr.get(
                '/api/card/importProcedures',
                {
                    importSurgeon: importSurgeon
                },
                successCallback
            );
        },

        /**
         * Assign a flow to this card.
         * @param cardId
         * @param flowId
         * @param successCallback
         */
        assignFlow: function(cardId, flowId, successCallback)
        {
            opflowXhr.post(
                '/api/card/assignFlow?' + $.param(
                    {
                        cardId: cardId,
                        flowId: flowId
                    }),
                {},
                successCallback
            );
        },

        /**
         * Assign a room setup to this card.
         * @param cardId
         * @param roomSetupId
         * @param successCallback
         */
        assignRoomSetup: function (cardId, roomSetupId, successCallback) {
            opflowXhr.post(
                '/api/card/assignRoomSetup?' + $.param(
                    {
                        cardId: cardId,
                        roomSetupId: roomSetupId
                    }),
                {},
                successCallback
            );
        },

        /**
         * Creates a new card object.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {
            opflowXhr.post(
                '/api/Card',
                cardObject,
                successCallback
            );
        },

        /**
         * Updates an existing card.  Include cardID as a property of the cardObject.
         * @param cardId
         * @param cardObject
         * @param successCallback
         */
        update: function(cardId, cardObject, successCallback) {
            opflowXhr.put(
                '/api/Card/' + cardId,
                cardObject,
                successCallback
            );
        },

        /**
         * Propose change to card item counts.
         * @param surgeryId
         * @param cardId
         * @param target
         * @param editData
         * @param successCallback
         */
        updateQuantityRequest: function (surgeryId, cardId, target, editData, successCallback) {
            opflowXhr.put(
                '/api/card/updateQuantityRequest?' + $.param(
                {
                    cardId: cardId,
                    surgeryId: surgeryId
                }),
                {
                    Target: target,
                    EditData: editData
                },
                successCallback
            );
        },

        /**
         * Updates the open and hold quantities for the specified card item on the specified card.
         * @param cardId
         * @param itemId
         * @param openQuantity
         * @param holdQuantity
         * @param successCallback
         */
        updateQuantity: function(cardId, itemId, openQuantity, holdQuantity, successCallback) {
            opflowXhr.put(
                '/api/card/updateQuantity?cardId=' + cardId,
                {
                    ItemID: itemId,
                    OpenQty: openQuantity,
                    HoldQty: holdQuantity
                },
                successCallback
            );
        },

        /**
         * Updates the open and hold quantities for the specified card item on the specified card.
         * @param cardId
         * @param itemId
         * @param holdQuantity
         * @param successCallback
         */
        updateHoldQuantity: function(cardId, itemId, holdQuantity, successCallback) {
            opflowXhr.put(
                '/api/card/updateQuantity?cardId=' + cardId,
                {
                    ItemID: itemId,
                    HoldQty: holdQuantity
                },
                successCallback
            );
        },

        /**
         * Updates the open and hold quantities for the specified card item on the specified card.
         * @param cardId
         * @param itemId
         * @param openQuantity
         * @param successCallback
         */
        updateOpenQuantity: function(cardId, itemId, openQuantity, successCallback) {
            opflowXhr.put(
                '/api/card/updateQuantity?cardId=' + cardId,
                {
                    ItemID: itemId,
                    OpenQty: openQuantity
                },
                successCallback
            );
        },

        /**
         * Adds the specified user to the specified card.
         * @param cardId
         * @param userId
         * @param successCallback
         */
        addUser: function(cardId, userId, successCallback) {
            opflowXhr.post(
                '/api/card/cardUser?cardId=' + cardId + '&userId=' + userId,
                {},
                successCallback
            );
        },

        /**
         * Adds a CPT Code to the card.
         * @param cardId
         * @param cptCode
         * @param successCallback
         * @param errorCallback
         */
        addProcedure: function(cardId, procedureId, successCallback, errorCallback) {
            opflowXhr.withErrorHandler(
                'put',
                '/api/card/cardProcedure?cardId=' + cardId + '&procedureId=' + procedureId,
                {},
                successCallback,
                errorCallback
            );
        },

        /**
         * Remove a procedure from the card.
         * @param cardId
         * @param procedureId
         * @param successCallback
         * @param errorCallback
         */
        deleteProcedure: function (cardId, procedureId, successCallback) {
            opflowXhr.delete(
                '/api/card/cardProcedure?cardId=' + cardId + '&procedureId=' + procedureId,
                {},
                successCallback
            );
        },

        /**
         * Deletes the card having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {
            opflowXhr.delete(
                '/api/card?id=' + id,
                {},
                successCallback
            );
        }
    };
});