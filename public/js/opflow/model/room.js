define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function room() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Room object.
         * @return Card
         */
        new: function () {
            return room();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Passes the Room object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (roomGroupId, typeId, successCallback) {
            opflowXhr.get(
                '/api/room',
                {
                    roomGroupId: roomGroupId,
                    typeId: typeId
                },
                successCallback
            );
        },

        /**
         * Calls for a list of room groups.
         * @param function successCallback
         */
        getGroups: function (successCallback) {
            opflowXhr.get(
                '/api/room/groups',
                {
                },
                successCallback
            );
        },

        /**
         * Calls for a list of room types.
         * @param function successCallback
         */
        getTypes: function (successCallback) {
            opflowXhr.get(
                '/api/room/types',
                {
                },
                successCallback
            );
        },

        /**
         * Passes a list of room groups to the success callback.
         * @param successCallback
         */
        getGroups: function (successCallback) {
            opflowXhr.get(
                '/api/room/groups',
                {},
                successCallback
            );
        },

        createRoom: function (Description, RoomTypeID, RoomGroupID, successCallback) {
            opflowXhr.post(
                '/api/room?',
                {
                    Description: Description,
                    RoomTypeID: RoomTypeID,
                    RoomGroupID: RoomGroupID
                },
                successCallback
            );
        },

        /**
         * Deletes the provided room object. 
         * @param roomId
         * @param function successCallback
         */
        deleteNotification: function (roomId, successCallback) {
            opflowXhr.delete(
                '/api/room?' +
                $.param(
                    {
                        roomId: roomId
                    }
                ),
                {
                },
                successCallback
            );
        },

        editRoom: function (roomId, Description, RoomTypeID, RoomGroupID, successCallback) {
            opflowXhr.put(
                '/api/room?' +
                $.param(
                    {
                        roomId: roomId
                    }
                ),
                {
                    Description: Description,
                    RoomTypeID: RoomTypeID,
                    RoomGroupID: RoomGroupID
                },
                successCallback
            );
        }
    };
});