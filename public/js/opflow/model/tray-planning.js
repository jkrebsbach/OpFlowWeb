define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayPlanning() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayPlanning: function (trayPlanId, successCallback) {
            opflowXhr.get(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                },
                successCallback
            );
        },

        updateTrayPlan: function (trayPlanId, planName, instruments, successCallback) {
            opflowXhr.post(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                    PlaneName: planName,
                    Instruments: instruments
                },
                successCallback
            );
        }
    };
});