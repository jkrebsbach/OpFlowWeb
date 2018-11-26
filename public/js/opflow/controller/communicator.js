/**
 * /communicator.html page.
 */
define(['jquery', 
        'handlebars',
        'lodash',
        'moment',
        'datepicker',
        'opflow/model/users',
        'opflow/model/communicator',
        'opflow/controller/communicator-common',
        'text!opflow/view/partials/communication-group-template.html',
        'text!opflow/view/partials/communication-chat-template.html', 
        'text!opflow/view/communicator/app-content-header.html'], 
    function ($,
        hbr,
        lodash,
        moment,
        datepicker,
        users,
        communicator,
        communicatorCommon,
        communicationGroupTemplate,
        communicationChatTemplate,
        appHeaderTemplate) {

    var numberOfConversations; //Number of conversations, used to check if a new conversation came across on refresh
    var arrayOfLatestInsertTimestamps;
    var userList;

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        
        var today = moment().format('MM/DD/YYYY');
        $('#communication-start-date').val(today);
        $('#communication-end-date').val(today);

        $(".datepicker").datetimepicker({
            format: 'MM/DD/YYYY'
        }).on('dp.change', function (ev) {
            loadChatPanels();
        });

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(appHeaderTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
        
        loadChatPanels();

        $("#createMessage").on('click', function(){
            $("#addNewConversation").modal();
            getListOfUsers();
        });

        communicatorCommon.loadChatPanels = loadChatPanels;
    };

        var loadChatPanels = function() {
            communicator.findMessageGroups(
                $('#communication-start-date').val(),
                $('#communication-end-date').val(),
                function(data) {
                    numberOfConversations = data.length;
                    arrayOfLatestInsertTimestamps = new Array(data.length); //create the array to store timestamps
                    populateConversations(data);
                }
            );
        };

        var getListOfUsers = function() {
            users.searchUsers(
                null,
                null,
                function(data) {
                    userList = data;

                    $('#listOfAllUsers').empty();
                    $.each(userList, function (i, user) {
                        $('#listOfAllUsers').append($('<option>', {
                            value: user.UserID,
                            text: window.getStaffRoleNameByStaffRoleId(user.RoleID) + ': ' + user.LastName + ', ' + user.FirstName
                        }));
                    });
                }
            );
        };

        var populateConversations = function(data) {
            var groupTemplate = hbr.compile(communicationGroupTemplate);
            
            $.each(data,
                function(i, item) {
                    item.BackgroundColor = (item.SurgeryID == null ? '#5ab39f' : '#7fb4e1');
                });

            var surgeryChats = _.filter(data,
                function(group) {
                    return group.SurgeryID != null;
                });

            var privateChats = _.filter(data,
                function(group) {
                    return group.SurgeryID == null;
                });

            $('#listOfSurgeryConversations').html(groupTemplate({
                Groups: surgeryChats,
                Deletable: 0
            }));
            $('#listOfPrivateConversations').html(groupTemplate({
                Groups: privateChats,
                Deletable: 1
            }));

            $.each(data, function (i, communicationGroup) {
                communicatorCommon.populateGroupChatMessage(communicationGroup);
            });
        };

    // Initialize the page.
    init();

    // Public API
    return {
        init: init
    };

});