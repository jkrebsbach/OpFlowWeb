define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayPlanning() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayPlanning: function (trayPlanId, specialtyId, successCallback) {
            opflowXhr.get(
                '/api/trayplan/trayplan/' + trayPlanId + '?' + $.param({
                    specialtyId: specialtyId
                }),
                {
                },
                successCallback
            );
        },

        updateTrayPlan: function (trayPlanId, planName, specialtyId, instruments, successCallback) {
            opflowXhr.post(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                    PlanName: planName,
                    SpecialtyID: specialtyId,
                    Instruments: instruments
                },
                successCallback
            );
        }
    };
});