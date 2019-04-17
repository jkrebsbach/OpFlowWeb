define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function internal() {
        return {
        };
    }

    // Public API
    return {

        new: function () {
            return internal();
        },

        getSetup: function (successCallback) {
            opflowXhr.get(
                '/api/internal/setup',
                {
                },
                successCallback
            );
        },

        setLocation: function (providerId, locationId, successCallback) {
            opflowXhr.put(
                '/api/internal/location?' + $.param({
                    providerId: providerId,
                    locationId: locationId
                }),
                {
                },
                successCallback
            );
        }
    };
});