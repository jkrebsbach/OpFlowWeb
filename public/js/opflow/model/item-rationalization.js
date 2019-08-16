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