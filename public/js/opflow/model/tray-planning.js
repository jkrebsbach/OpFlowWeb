define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayPlanning() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayPlanning: function (successCallback) {
            opflowXhr.get(
                '/api/trayplan/trayplan',
                {
                },
                successCallback
            );
        }
    };
});