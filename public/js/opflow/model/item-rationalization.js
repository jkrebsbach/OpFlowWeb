define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function administration() {
        return {
        };
    }

    // Public API
    return {
        
        getItems: function (specialtyId, minCost, maxCost, successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/item',
                {
                    specialtyId: specialtyId,
                    minCost: minCost,
                    maxCost: maxCost
                },
                successCallback
            );
        },

        zzzAAA: function (successCallback) {
            opflowXhr.get(
                '/api/itemRationalization/item',
                {
                },
                successCallback
            );
        }
    };
});