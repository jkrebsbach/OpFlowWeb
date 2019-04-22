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
        

        getReports: function(successCallback) {
            opflowXhr.get(
                '/api/analytics',
                {
                },
                successCallback
            );
        }
    };
});