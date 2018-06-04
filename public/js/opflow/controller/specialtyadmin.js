/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',  
        'opflow/model/specialty',  
        'text!opflow/view/specialtyadmin/app-content-header.html', 
        'text!opflow/view/specialtyadmin/list.html' ], 
    function($, hbr, moment, datepicker, specialty, template, listTemplate) {

    
    /**
     * Initialize the page.
     * @return void
     */
        var init = function() {

            // Admin users only
            if (OpFlow.AuthorizedUser.RoleType != 'Admin')
                window.location = '/Home.html';

            $('.action-buttons-table').on("click", '#new-specialty-button', function () {
                showNewSpecialtyModal();
            });

            $('#add-specialty-modal').on("click", '#save-specialty-button', function () {
                saveNewSpecialty();
            });

            // Event handler to edit card items
            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));

            getListOfSpecialties();

            
        }

        var getListOfSpecialties = function(){
            specialty.get(
                function (data) {
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(data));

                    // load role & specialty dropdowns in grid
                    //refreshPage();
                }
            );
        }

        /**
         * Allow administrators to edit a specialty.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var specialtyId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the user interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var specialtyName = $editRow.find('.item-edit-specialtyName').val();
                    var specialtyDescription = $editRow.find('.item-edit-specialtyDescription').val();
                    specialty.editSpecialty(specialtyId, specialtyName, specialtyDescription, function (data) {
                        getListOfSpecialties();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var showNewSpecialtyModal = function () {
            $('#new-specialty-id').val('');
            $('#new-specialty-description').val('');


            $('#add-specialty-modal').modal('show');
        };

        var saveNewSpecialty = function() {
            var specialtyName = $('#new-specialty-name').val();
            var specialtyDescription = $('#new-specialty-description').val();

            specialty.createSpecialty(specialtyName, specialtyDescription, function (data) {
                $('#add-specialty-modal').modal('hide');

                // refresh user table as appropriate
                getListOfSpecialties();
            });
        }

    // Initialize the page.
    init();

    // Public API
    return {};
});