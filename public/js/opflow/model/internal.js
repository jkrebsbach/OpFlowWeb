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
        },

        addLocation: function (provider, location, successCallback) {
            opflowXhr.post(
                '/api/internal/location',
                {
                    Provider: provider,
                    Location: location
                },
                successCallback
            );
        }
    };
});