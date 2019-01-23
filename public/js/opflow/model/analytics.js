define([
    'jquery',
    'opflow/model/opflowxhr'
], function(
    $,
    opflowXhr
    ) {

    // Private members
    function analytics() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an array of all items required for the card list header
         * @param tableId (optional) - pass null to return all analytics
         * @param successCallback
         */
        getTrayRationalization: function (successCallback) {
            opflowXhr.get(
                '/api/analytics/trayRationalization',
                {
                },
                successCallback
            );
        }
    };
});