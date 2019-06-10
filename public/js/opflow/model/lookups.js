define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function lookups() {
        return {
        };
    }

    // Public API
    return {

        getStates: function (successCallback) {
            opflowXhr.get(
                '/api/lookup/states',
                {},
                successCallback
            );
        }
    };
});