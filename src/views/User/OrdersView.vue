<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" sm="8" lg="6">
        <h1 class="text--secondary mb-3 mt-3">Orders</h1>
        
        <!-- Список заказов -->
        <v-list subheader two-line flat>
          <v-list-item>
            <template v-slot:prepend>
              <v-list-item-action>
                <v-checkbox
                  input-value="false"
                  color="primary"
                ></v-checkbox>
              </v-list-item-action>
            </template>

            <v-list-item-title>Title</v-list-item-title>
            <v-list-item-subtitle>Phone</v-list-item-subtitle>

            <template v-slot:append>
              <v-list-item-action>
                <v-btn class="primary">Open</v-btn>
              </v-list-item-action>
            </template>
          </v-list-item>
        </v-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'OrdersView',
  data() {
    return {}
  }
}
</script>