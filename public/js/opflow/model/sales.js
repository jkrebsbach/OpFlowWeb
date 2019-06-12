define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function sales() {
        return {
        };
    }

    // Public API
    return {

        exportPDF: function (salesModel, successCallback) {
            opflowXhr.put(
                '/api/sales/pdf',
                salesModel,
                successCallback
            );
        }
    };
});