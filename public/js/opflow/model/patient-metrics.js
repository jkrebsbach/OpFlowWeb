define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function sales() {
        return {
        };
    }

    // Public API
    return {

        getMetrics: function (salesModel, successCallback) {
            opflowXhr.get(
                '/api/sales/pdf',
                salesModel,
                successCallback
            );
        }
    };
});