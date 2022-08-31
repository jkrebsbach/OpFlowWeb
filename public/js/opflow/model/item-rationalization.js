define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {
        
        getSummary: function (successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/summary',
                {
                },
                successCallback
            );
        },

        getCardCategories: function (specialtyId, surgeonId, cardName, hierarchyLevel, cardCategoryId, cardSortField, cardSortDir, successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/cardCategories',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    cardName: cardName,
                    hierarchyLevel: hierarchyLevel,
                    cardCategoryId: cardCategoryId,
                    cardSortField: cardSortField,
                    cardSortDir: cardSortDir
                },
                successCallback
            );
        },

        getItems: function (specialtyId, surgeonId, minCost, maxCost, successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/item',
                {
                    specialtyId: specialtyId,
                    surgeonId: surgeonId,
                    minCost: minCost,
                    maxCost: maxCost
                },
                successCallback
            );
        },

        searchItems: function (itemName, minCost, maxCost, successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/search',
                {
                    itemName: itemName,
                    minCost: minCost,
                    maxCost: maxCost
                },
                successCallback
            );
        },

        searchAuditCase(specialtyId, itemName, surgeonId, cardId, beginDate, endDate, successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/searchAudits',
                {
                    specialtyId: specialtyId,
                    itemName: itemName,
                    surgeonId: surgeonId,
                    cardId: cardId,
                    beginDate: beginDate,
                    endDate: endDate
                },
                successCallback
            );
            
        },

        updateCardCategoryXRefs: function(hierarchyLevel, cardCategory, cardList, successCallback) {
            opflowXhr.post(
                '/api/itemRationalization/cardCategories',
                {
                    hierarchyLevel: hierarchyLevel,
                    cardCategory: cardCategory,
                    cards: cardList
                },
                successCallback
            );
        },

        insertCardCategoryXRef: function (cardCategoryId, cardId, successCallback) {
            opflowXhr.post(
                '/api/itemRationalization/cardCategoryXref?' + $.param({
                    CardCategoryID: cardCategoryId
                }),
                {
                    CardID: cardId
                },
                successCallback
            );
        },

        deleteCardCategoryXRef: function(cardCategoryXRefId, successCallback) {
            opflowXhr.delete(
                '/api/itemRationalization/cardCategories/' + cardCategoryXRefId,
                {
                },
                successCallback
            );
        },

        addAuditCase(surgeries, target, successCallback) {
            opflowXhr.post(
                '/api/itemRationalization/audits',
                {
                    surgeries: surgeries,
                    target: target
                },
                successCallback
            );
        },

        updateAudits(audits, target, successCallback) {
            opflowXhr.put(
                '/api/itemRationalization/audits',
                {
                    audits: audits,
                    target: target
                },
                successCallback
            );
        },

        exportAudits(target, successCallback) {
            opflowXhr.getFile(
                '/api/itemRationalization/audits/csv',
                {
                    target: target
                },
                successCallback
            );
        },

        finishAudit(surgeryId, target, successCallback) {
            opflowXhr.put(
                '/api/itemRationalization/auditComplete?' + $.param({
                    surgeryId: surgeryId,
                    target: target
                }),
                {
                },
                successCallback
            );
        },

        deleteAudit(surgeryId, target, successCallback) {
            opflowXhr.delete(
                '/api/itemRationalization/audits?' + $.param({
                    surgeryId: surgeryId,
                    target: target
                }),
                {
                },
                successCallback
            );
        },

        setCountNeeded: function (itemId, countNeeded, successCallback) {
            opflowXhr.put(
                '/api/itemRationalization/countNeeded?' + $.param({
                    itemId: itemId,
                    countNeeded: countNeeded
                }),
                {
                },
                successCallback
            );
        }
    };
});